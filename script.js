function register() { 
    fetch("http://localhost:5000/register", { 
        method: "POST", 
        headers: {"Content-Type": "application/json"}, 
        body: JSON.stringify({ 
            matricule: document.getElementById("matricule").value, 
            nom: document.getElementById("nom").value, 
            filiere: document.getElementById("filiere").value 
        }) 
    }).then(res => res.json()) 
      .then(data => alert(data.message)); 
} 
 
function presence() { 
    fetch("http://localhost:5000/presence", { 
        method: "POST", 
        headers: {"Content-Type": "application/json"}, 
        body: JSON.stringify({ 
            matricule: document.getElementById("matricule").value 
        }) 
    }).then(res => res.json()) 
      .then(data => alert(data.message)); 
} 
async function authenticateAndMark() {

    if (!window.PublicKeyCredential) {
        alert("La biométrie n'est pas supportée sur ce téléphone.");
        return;
    }

    try {
        // Demande d'authentification biométrique
        await navigator.credentials.get({
            publicKey: {
                challenge: new Uint8Array(32),
                timeout: 60000,
                userVerification: "required"
            }
        });

        // Si on arrive ici → empreinte VALIDÉE
        markPresence();

    } catch (error) {
        alert("Authentification échouée");
    }
}

function markPresence() {
    const matricule = document.getElementById("matricule").value;

    fetch("http://localhost:5000/presence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matricule })
    })
    .then(res => res.json())
    .then(data => alert(data.message))
    .catch(() => {
        saveOfflinePresence(matricule);
        alert("Présence enregistrée hors ligne");
    });
}
function saveOfflinePresence(matricule) {
    let data = JSON.parse(localStorage.getItem("offline_presence")) || [];
    data.push({
        matricule: matricule,
        date: new Date().toISOString()
    });
    localStorage.setItem("offline_presence", JSON.stringify(data));
}

function syncOfflinePresence() {
    let data = JSON.parse(localStorage.getItem("offline_presence")) || [];
    if (data.length === 0) return;

    data.forEach(item => {
        fetch("http://localhost:5000/presence", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ matricule: item.matricule })
        });
    });

    localStorage.removeItem("offline_presence");
}

window.addEventListener("online", syncOfflinePresence);
function loadPresences() {
    fetch("http://localhost:5000/dashboard/presences")
        .then(res => res.json())
        .then(data => {
            const tbody = document.querySelector("#presenceTable tbody");
            tbody.innerHTML = "";

            data.forEach(p => {
                const row = `
                    <tr>
                        <td>${p.matricule}</td>
                        <td>${p.nom}</td>
                        <td>${p.filiere}</td>
                        <td>${p.date}</td>
                        <td>${p.heure}</td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });
        });
}

