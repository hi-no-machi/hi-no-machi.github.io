// Firebase のつなぎ先。ブラウザに配られる公開の値で、秘密ではない（守りはデータベースのルール側）
window.FB_CONFIG = {
  apiKey: 'AIzaSyAjxde_URWx2Y6BNr370oqtvNRY2_n4gTU',
  authDomain: 'hi-no-machi.firebaseapp.com',
  databaseURL: 'https://hi-no-machi-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'hi-no-machi',
  appId: '1:53991955501:web:a89d6e5fd849f1ec10eca4'
};
// だれでも来られる街のつなぎ先。無料の枠を分けるため、上とは別の Firebase にする。null の間は、舟も、もう1つの街も出ない
window.FB_OPEN = {
  apiKey: 'AIzaSyD9j9Y54KkR9mBra7I7mcSQGNUi6GxRLfI',
  authDomain: 'hi-no-machi-open.firebaseapp.com',
  databaseURL: 'https://hi-no-machi-open-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'hi-no-machi-open',
  appId: '1:1055523269629:web:9cbb329e9ed0f853ec4794'
};
