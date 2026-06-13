// Fichier injecté directement à la page visit

let tooltip = null; //le petit div flottant

document.addEventListener("selectionchange",()=>{ //quand on selectionne qqchose
    //recuperer le string selectionné
    let wordString = document.getSelection().toString();

    //Supprimer le tooltip precedent
    if(tooltip){
        tooltip.remove();
        tooltip = null;
    }
    if(!wordString) return;

    // Récup le nombre de mots
    let wordCount = wordString.split(/\s+/).length;

    // Recup position du selection
    const range = window.getSelection().getRangeAt(0);
    const rect = range.getBoundingClientRect();

    // Creer la div popup
    tooltip = document.createElement("div");
    tooltip.textContent = `${wordCount} mot${wordCount > 1 ? 's':''}`;

    // Style de tooltip
    Object.assign(tooltip.style,{
        position: "fixed",
        top:`${rect.top - 36}px`,
        left:`${rect.left}px`,
        color:"white",
        padding:"4px 10px",
        zIndex: "999999",
        pointerEvents: "none",
        background: "#1a1a2e"
    });

    // Injecter le tooltip sur la page
    document.body.appendChild(tooltip);

    // faire disparaitre apres 4sec
    setTimeout(()=>{
        if(tooltip){
            tooltip.remove();
            tooltip = null;
        }
    },4000);

    // Sauvegarder dans le storage de l'extension (pour que popup.js puisse recuperer le nb de mots)
    chrome.storage.local.set({wordCount:wordCount});
});