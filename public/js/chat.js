const token = localStorage.getItem("token");

if (!token) {

    window.location.href = "/";

}

const socket = io("http://localhost:3000", {

    auth: {

        token

    }

});

// ---------------- DOM ----------------

const contactsList = document.getElementById("contactsList");

const groupChat = document.getElementById("groupChat");

const chatTitle = document.getElementById("chatTitle");

const chatMessages = document.getElementById("chatMessages");

const inputMessage = document.getElementById("message");

const sendBtn = document.getElementById("sendBtn");

const logoutBtn = document.getElementById("logoutBtn");

// ---------------- Application State ----------------

const currentChat = {

    type: null,          // "group" | "private"

    receiverId: null,

    roomId: null

};

let currentUserId = null;