let currentUser = null;
let allTasks = [];

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
}

window.onload = function() {
    if (localStorage.getItem('theme') === 'dark') document.body.classList.add('dark-mode');
    let sessionActuelle = localStorage.getItem("sessionActive");
    if (sessionActuelle) {
        currentUser = JSON.parse(sessionActuelle);
        ouvrirEspaceUtilisateur();
    }
};

function afficherMessageAuth(texte, typeClasse) {
    let msgZone = document.getElementById('authMessage');
    msgZone.innerText = texte;
    msgZone.className = "message-box " + typeClasse;
    msgZone.classList.remove('hidden');
}

function inscrire() {
    let nom = document.getElementById('authNom').value.trim();
    let email = document.getElementById('authEmail').value.trim();
    let password = document.getElementById('authPassword').value.trim();
    if (nom === "" || email === "" || password === "") {
        afficherMessageAuth("Tous les champs sont obligatoires.", "erreur"); return;
    }
    let utilisateurs = JSON.parse(localStorage.getItem("hestimUsers")) || [];
    if (utilisateurs.some(user => user.email === email)) {
        afficherMessageAuth("Cette adresse email est déjà utilisée.", "erreur"); return;
    }
    utilisateurs.push({ nom: nom, email: email, password: password });
    localStorage.setItem("hestimUsers", JSON.stringify(utilisateurs));
    afficherMessageAuth("Inscription réussie !", "succes");
}

function seConnecter() {
    let email = document.getElementById('authEmail').value.trim();
    let password = document.getElementById('authPassword').value.trim();
    let utilisateurs = JSON.parse(localStorage.getItem("hestimUsers")) || [];
    let utilisateurTrouve = utilisateurs.find(user => user.email === email && user.password === password);
    
    if (utilisateurTrouve) {
        currentUser = utilisateurTrouve;
        localStorage.setItem("sessionActive", JSON.stringify(currentUser));
        ouvrirEspaceUtilisateur();
    } else {
        afficherMessageAuth("Email ou mot de passe incorrect.", "erreur");
    }
}

function ouvrirEspaceUtilisateur() {
    document.getElementById('authContainer').classList.add('hidden');
    document.getElementById('appContainer').classList.remove('hidden');
    document.getElementById('btnDeconnexion').classList.remove('hidden');
    document.getElementById('titreUtilisateur').innerText = "Bonjour " + currentUser.nom;
    
    document.getElementById('histAjout').innerText = localStorage.getItem("lastAdded_" + currentUser.email) || "-";
    document.getElementById('histSuppr').innerText = localStorage.getItem("lastDeleted_" + currentUser.email) || "-";
    
    chargerToutesLesTaches();
}

function seDeconnecter() {
    currentUser = null;
    localStorage.removeItem("sessionActive");
    location.reload();
}

function chargerToutesLesTaches() {
    allTasks = JSON.parse(localStorage.getItem("hestimTasks")) || [];
    displayTasks();
}

function sauvegarderTaches() {
    localStorage.setItem("hestimTasks", JSON.stringify(allTasks));
}

function addTask(titre, description) {
    if (titre.trim() === "") return;
    let task = {
        id: Date.now(),
        titre: titre,
        description: description || "",
        status: false,
        date: new Date().toLocaleDateString('fr-FR'),
        owner: currentUser.email
    };
    allTasks.push(task);
    localStorage.setItem("lastAdded_" + currentUser.email, titre);
    document.getElementById('histAjout').innerText = titre;
    sauvegarderTaches();
    displayTasks();
}

function displayTasks() {
    let zoneAffichage = document.getElementById("listeTaches");
    if (!zoneAffichage) return;
    
    zoneAffichage.innerHTML = ""; 
    let query = document.getElementById('inputSearch').value.toLowerCase();
    let userTasks = allTasks.filter(t => t.owner === currentUser.email);
    
    let filteredTasks = userTasks.filter(t => {
        let desc = t.description || "";
        let textStatut = t.status ? "terminé fait" : "en cours reste";
        return t.titre.toLowerCase().includes(query) || 
               desc.toLowerCase().includes(query) || 
               textStatut.includes(query);
    });

    for (let t of filteredTasks) {
        let desc = t.description || "";
        let isUrgent = desc.toLowerCase().includes("urgent");
        let classeStyle = "tache-item" + (isUrgent ? " urgent" : "") + (t.status ? " fait" : "");
        let statutTexte = t.status ? "✅ Terminé" : "⏳ En cours";

        zoneAffichage.innerHTML += `
            <div class="${classeStyle}">
                <span class="date-texte">${t.date}</span>
                <strong>${t.titre}</strong><br>
                <small>Statut : ${statutTexte} | ${desc || "/"}</small>
                <div class="actions">
                    <button class="btn-blue" onclick="toggleDone(${t.id})">✓</button>
                    <button class="btn-delete" onclick="deleteTask(${t.id})">🗑</button>
                </div>
            </div>`;
    }

    document.getElementById("statTotal").innerText = userTasks.length;
    document.getElementById("statFait").innerText = userTasks.filter(t => t.status).length;
    document.getElementById("statReste").innerText = userTasks.filter(t => !t.status).length;
}

function deleteTask(idTache) {
    let task = allTasks.find(t => t.id === idTache);
    if (task) {
        localStorage.setItem("lastDeleted_" + currentUser.email, task.titre);
        document.getElementById('histSuppr').innerText = task.titre;
    }
    allTasks = allTasks.filter(t => t.id !== idTache);
    sauvegarderTaches();
    displayTasks();
}

function toggleDone(idTache) {
    let task = allTasks.find(t => t.id === idTache);
    if (task) {
        task.status = !task.status; 
        sauvegarderTaches();
        displayTasks();
    }
}

function gererAjout() {
    let it = document.getElementById("inputTitre"), id = document.getElementById("inputDesc");
    addTask(it.value, id.value);
    it.value = ""; id.value = ""; it.focus();
}