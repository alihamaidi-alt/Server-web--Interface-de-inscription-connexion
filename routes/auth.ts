import express, { Request, Response } from "express";
import bcrypt from "bcrypt";
import { db }  from "../database";
import { encryptNom, encryptEmail, decryptNom, decryptEmail } from "../crypto";

const router = express.Router();

router.post("/register", async (req: Request, res: Response) => {
    const { nom, prenom, email, password } = req.body;
    if (!nom || !prenom || !email || !password)
        return res.status(400).send("Tous les champs sont requis");

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query(
            "INSERT INTO utilisateur (nom, prenom, email, mot_de_passe) VALUES (?, ?, ?, ?)",
            [encryptNom(nom), encryptNom(prenom), encryptEmail(email), hashedPassword]
        );
        res.status(201).send("Utilisateur créé !");
    } catch (err: any) {
        if (err.code === "ER_DUP_ENTRY") return res.status(400).send("Email déjà utilisé");
        res.status(500).send("Erreur serveur");
    }
});

router.post("/login", async (req: Request, res: Response) => {
    const { email, password } = req.body;
   // console.log("📩 [LOGIN] Body reçu:", { email, password: password ? "***" : undefined });

    if (!email || !password)
        return res.status(400).json({ message: "Email et mot de passe requis" });

    try {
        const encryptedEmail = encryptEmail(email);
        //console.log("🔐 [LOGIN] Email chiffré pour la recherche:", encryptedEmail);

        const [rows]: any = await db.query(
            "SELECT id, nom, email, mot_de_passe FROM utilisateur WHERE email = ?",
            [encryptedEmail]
        );
        //console.log("🔍 [LOGIN] Résultat SELECT:", rows.length, "utilisateur(s) trouvé(s)");

        if (rows.length === 0) {
           // console.log("❌ [LOGIN] Aucun utilisateur trouvé pour cet email chiffré");
            return res.status(401).json({ message: "Utilisateur non trouvé" });
        }

        const user = rows[0];
       // console.log("👤 [LOGIN] Utilisateur trouvé, id:", user.id);

        const isValid = await bcrypt.compare(password, user.mot_de_passe);
        //console.log("🔑 [LOGIN] Mot de passe valide ?", isValid);

        if (!isValid) {
           // console.log("❌ [LOGIN] Mot de passe incorrect pour id:", user.id);
            return res.status(401).json({ message: "Mot de passe incorrect" });
        }

        const encryptedEmailForUpdate = encryptEmail(email);
        //console.log("📝 [LOGIN] Tentative UPDATE etat=1 pour email chiffré:", encryptedEmailForUpdate);
        //console.log("🔎 [LOGIN] email utilisé pour SELECT === email pour UPDATE ?", encryptedEmail === encryptedEmailForUpdate);

        const [updateResult]: any = await db.query(
            "UPDATE utilisateur SET etat = 1 WHERE email = ?",
            [encryptedEmailForUpdate]
        );
        /*console.log("✅ [LOGIN] Résultat UPDATE:", {
            affectedRows: updateResult.affectedRows,
            changedRows: updateResult.changedRows,
            info: updateResult.info
        });*/

        if (updateResult.affectedRows === 0) {
            console.warn("⚠️  [LOGIN] UPDATE n'a affecté aucune ligne ! Vérifier la colonne 'etat' et la valeur de l'email");
        }

        res.json({
            message: "Connexion réussie !",
            nom: decryptNom(user.nom),
            email: decryptEmail(user.email)
        });

    } catch (err) {
        console.error("💥 [LOGIN] Erreur catch:", err);
        res.status(500).json({ message: "Erreur serveur" });
    }
});

export default router;