Dans de ce projet, j'ai essayé de développer une application web qui comprends une page d'inscription et une page de connexion, l'objectif est de permettre à l'utilisateur de créer un compte et de s'authentifier tout en essayant de sécuriser  ses données personnelles 
l'interface a été faite en HTML, CSS et JavaScript tandis que la partie serveur a été développé en TypeScript avec Node.js.

Le backend communique avec la base de données grace à des APIs qui font les opérations d'inscription et de connexion et qui sont appélés depuis le front end, et pour la sécurité, les mots de passe des utilisateurs se font automatiquement hachés avant d'être enregistrés dans la base de données, et les informations personnelles (le nom, le prénom et l'adresse e-mail) sont chiffrées. 

Pour utiliser l'application, il fzut configurer les informations de connexion a la base de données dans le fichier database.ts. pour ue le serveur puisse être lancé depuis le terminal à l'aide de la commande npx ts-node server.ts. 

Le fichier database.ts, contient les paramètres de connexion à la base de données, crypt.ts, conyient les fonctions de chiffrement et de hachage, quant à server.ts, il permet de démarrer le serveur Node.js.
