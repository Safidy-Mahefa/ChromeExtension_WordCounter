// Récup dans le local storage
chrome.storage.local.get("wordCount",(data)=>{
    document.getElementById("container").textContent = data.wordCount;
});
