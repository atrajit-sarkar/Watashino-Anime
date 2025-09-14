## Idea
`Watashino Anime` will be a anime streaming website. Here people will login/signup and can watch animes of their choice. For storage to upload animes we will use google drive.
The design of the website will be completely static for hosting in github pages. Mae the following pages-
- Home
- About
- Animes
- Profile
- Discover

## Design
- Morden, furutistic design with dark and light mode toggle.
- Use anime style animations and deisgn
- Super attractive for anime fans with naruto, dragon ball, demon slayers special effects animations all over the website from home page to all the pages including anime pages
- Dark theme\light theme toogle button

## Tech
- use html,css,javascript only
- use the following firebase config to conncet firestore to store userdata
```js
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAof_BU5ptrfMuTK2PHWq9pNn_s1PzJBB8",
  authDomain: "watashino-anime.firebaseapp.com",
  projectId: "watashino-anime",
  storageBucket: "watashino-anime.firebasestorage.app",
  messagingSenderId: "644024789985",
  appId: "1:644024789985:web:0be8aa80f6cf08d8d480a0",
  measurementId: "G-QZXHCPGNBJ"
};
```
## Features
-  use login with email and passwor
-  Store user progress of watching whch anime and which anime he finished watching how much hour he spent on the website and update the data in his profile page beautifully and when he logged in next time directly navigate him to the last watching unfinished anime page.
-  Enable the user to  select some prfile pic of him/her. There will be different anime character's cute avatars pre added from there he or she has to choose.
-  There will be option to find other user's from discover page with same interests as the user and accordigly the interest of the user will be updated by time he/she will spend watching different animes all data and aalystics should be stored in firestore to track that user-wide and accordignly display other users with similiar interests in the matched user's discover page. Where he/she can follow other users and interect with each other in a mini chat in the profile page if he or she accept his/her request.
-  Every use can comment on the video added in the website thus appreaing his presence with profile pic and name in the comment and from there clicking on his name or profile photo a user can see his or her profile and thus can follow them.
-  More features I will add next.
