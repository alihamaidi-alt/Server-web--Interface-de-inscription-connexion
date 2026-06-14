import express, { Request, Response } from "express";
import bcrypt from "bcrypt";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { db }  from "../database";
import { encryptEmail } from "../crypto";

const router = express.Router();

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
    }
});

router.post("/reset-password-verfication-mail", async (req: Request, res: Response) => {
    const { emailclient } = req.body;
    if (!emailclient)
        return res.status(400).json({ message: "Email requis" });

    try {
        const [rows]: any = await db.query(
            "SELECT id FROM utilisateur WHERE email = ?",
            [encryptEmail(emailclient)]
        );

        if (rows.length === 0)
            return res.status(404).json({ message: "Email introuvable" });

        const token = crypto.randomBytes(32).toString("hex");
        const expiry = new Date(Date.now() + 3600000);

        await db.query(
            "UPDATE utilisateur SET reset_token = ?, reset_token_expiry = ? WHERE id = ?",
            [token, expiry, rows[0].id]
        );

        await transporter.sendMail({
            from: process.env.MAIL_USER,
            to: emailclient,
            subject: "Réinitialisation de mot de passe",
            html: `
                <h2>Réinitialisation de mot de passe</h2>
                <p>Clique sur le lien ci-dessous :</p>
                <a href="${process.env.APP_URL}/reset.html?token=${token}">Réinitialiser</a>
                <p>Ce lien expire dans 1 heure.</p>
            `
        });

        res.status(200).json({ message: "Email envoyé !" });
    } catch (err) {
        res.status(500).json({ message: "Erreur lors de l'envoi" });
    }
});

router.post("/reset-password", async (req: Request, res: Response) => {
    const { token, password } = req.body;
    if (!token || !password)
        return res.status(400).send("Tous les champs sont requis");

    try {
        const [rows] = await db.query(
            "SELECT id FROM utilisateur WHERE reset_token = ? AND reset_token_expiry > NOW()",
            [token]
        ) as [{ id: number }[], any];

        if (rows.length === 0)
            return res.status(400).send("Token invalide ou expiré");

        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query(
            "UPDATE utilisateur SET mot_de_passe = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?",
            [hashedPassword, rows[0].id]
        );

        res.status(200).send("Mot de passe changé !");
    } catch (err) {
        res.status(500).send("Erreur serveur");
    }
});

router.post("/change-password", async (req: Request, res: Response) => {
    const { currentPassword, newPassword, currentEmail } = req.body;

    // ── 1. Vérification des champs ───────────────────────────────
    if (!currentPassword || !newPassword)
        return res.status(400).json({ message: "Tous les champs sont requis." });

    if (newPassword.length < 8)
        return res.status(400).json({ message: "Mot de passe trop court." });

    try {

        const [rows] = await db.query(
            "SELECT mot_de_passe FROM utilisateur WHERE email = ?",
            [encryptEmail(currentEmail)]
        ) as any[];

        if (rows.length === 0)
            return res.status(404).json({ message: "Utilisateur introuvable." });

        // ── 4. Vérifie l'ancien mot de passe ─────────────────────
        const match = await bcrypt.compare(currentPassword, rows[0].mot_de_passe);
        if (!match)
            return res.status(401).json({ message: "Mot de passe actuel incorrect." });

        // ── 5. Hash + sauvegarde du nouveau ──────────────────────
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await db.query(
            "UPDATE utilisateur SET mot_de_passe = ? WHERE email = ?",
            [hashedPassword, encryptEmail(currentEmail)]
        );

        res.status(200).json({ message: "Mot de passe mis à jour !" });

    } catch (err) {
        res.status(500).json({ message: "Erreur serveur." });
    }
});

export default router;