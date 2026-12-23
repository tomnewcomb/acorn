const root=document.querySelector('main');
root.innerHTML=ThingsPlay.render();
const game=root.querySelector('.ht-play');
game.classList.add('intro');
game.insertAdjacentHTML('afterbegin',`
  <div class="art">
    <img src="../programs/things/sprites/title.png" alt="Halls of the Things by Thomas Newcomb">
    <div>ACORN &nbsp; / &nbsp; AUGUST 1996</div>
  </div>`);
root.querySelector(".ht-help").insertAdjacentHTML("beforeend",`<p><strong>Play offline</strong> — Open this page online first. Once the game is cached, use Install app in your browser menu or Share → Add to Home Screen in Safari.</p><p id="offline" role="status"></p>`);
ThingsPlay.init(root,{base:'../programs/things/',standalone:true});
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').catch(console.warn);
  navigator.serviceWorker.ready.then(()=>{document.querySelector('#offline').textContent='Ready for offline play on this device.'});
}
