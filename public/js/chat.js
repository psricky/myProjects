// ===============================
// Socket Connection
// ===============================

const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "/";
}

const socket = io("http://localhost:3000", {
    auth: {
        token
    }
});

// ===============================
// DOM Elements
// ===============================

const contactsList = document.getElementById("contactsList");
const chatTitle = document.getElementById("chatTitle");
const chatStatus = document.getElementById("chatStatus");
const chatMessages = document.getElementById("chatMessages");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("message");
const logoutBtn = document.getElementById("logoutBtn");

// ===============================
// Global Variables
// ===============================

let currentUser = null;

const currentChat = {
    receiverId: null,
    roomId: null
};

// ===============================
// Utility Functions
// ===============================

function getPrivateRoomId(user1, user2) {

    return `private-${Math.min(user1, user2)}-${Math.max(user1, user2)}`;

}

function scrollToBottom() {

    chatMessages.scrollTop = chatMessages.scrollHeight;

}

// ===============================
// Logout
// ===============================

logoutBtn.addEventListener("click", () => {

    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");

    window.location.href = "/";

});

messageInput.disabled = true;

messageForm.querySelector("button").disabled = true;

// ===============================
// Initialize
// ===============================

document.addEventListener("DOMContentLoaded", initializeChat);

async function initializeChat() {

    currentUser = JSON.parse(
        localStorage.getItem("currentUser")
    );

    if (!currentUser) {

    window.location.href = "/";

}

    await loadContacts();

}

async function loadContacts() {

    try {

        const response = await axios.get(

            "http://localhost:3000/private/users",

            {
                headers: {
                    Authorization: token
                }
            }

        );

        displayContacts(response.data.users);

    }

    catch (err) {

        console.log(err);

    }

}

function displayContacts(users) {

    contactsList.innerHTML = "";

    users.forEach(user => {

        const contact = createContact(user);

        contactsList.appendChild(contact);

    });

}

function createContact(user) {

    const contact = document.createElement("div");

    contact.className = "conversation";

    contact.dataset.userid = user.id;
    contact.dataset.username = user.name;
    contact.dataset.online = "false";

    contact.innerHTML = `

        <div class="conversation-avatar">

            ${user.name.charAt(0).toUpperCase()}

        </div>

        <div class="conversation-details">

            <span class="conversation-name">

                ${user.name}

            </span>

            <small class="conversation-status">

                Offline

            </small>

        </div>

    `;

    contact.addEventListener(

        "click",

        () => openPrivateChat(contact)

    );

    return contact;

}

async function openPrivateChat(contact) {

    messageInput.disabled = false;

    messageForm.querySelector("button").disabled = false;

    messageInput.focus();

    document.querySelectorAll(".conversation").forEach(item => {

        item.classList.remove("active");

    });

    contact.classList.add("active");

    currentChat.receiverId = Number(contact.dataset.userid);

    currentChat.roomId = getPrivateRoomId(

        currentUser.id,

        currentChat.receiverId

    );

    chatTitle.textContent = contact.dataset.username;

    chatStatus.textContent =
        contact.dataset.online === "true"
            ? "Online"
            : "Offline";

    socket.emit("join-private", {

        roomId: currentChat.roomId

    });

    await loadMessages(currentChat.receiverId);

}

async function loadMessages(receiverId) {

    try {

        const response = await axios.get(

            `http://localhost:3000/private/messages/${receiverId}`,

            {
                headers: {
                    Authorization: token
                }
            }

        );

        clearMessages();

        response.data.messages.forEach(message => {

            displayMessage(message);

        });

        scrollToBottom();

    }

    catch (err) {

        console.log(err);

    }

}

function displayMessage(message) {

    const div = document.createElement("div");

    div.classList.add("message");

    if (message.senderId === currentUser.id) {

        div.classList.add("sent");

    }

    else {

        div.classList.add("received");

    }

    const time = new Date(message.createdAt)
        .toLocaleTimeString([], {

            hour: "2-digit",

            minute: "2-digit"

        });

    div.innerHTML = `

        <div class="sender-name">

            ${message.sender.name}

        </div>

        <div class="message-text">

            ${message.message}

        </div>

        <div class="message-time">

            ${time}

        </div>

    `;

    chatMessages.appendChild(div);

}

messageForm.addEventListener(

    "submit",

    sendMessage

);

async function sendMessage(event) {

    event.preventDefault();

    if (!currentChat.receiverId) {

        return;

    }

    const text = messageInput.value.trim();

    if (!text) {

        return;

    }

    try {

        await axios.post(

            "http://localhost:3000/private/message",

            {

                receiverId: currentChat.receiverId,

                message: text

            },

            {

                headers: {

                    Authorization: token

                }

            }

        );

        messageInput.value = "";

        messageInput.focus();

    }

    catch (err) {

        console.log(err);

    }

}

socket.on("private-message", message => {

    const roomId = getPrivateRoomId(

        message.senderId,

        message.receiverId

    );

    if (roomId !== currentChat.roomId) {

        return;

    }

    displayMessage(message);

    scrollToBottom();

});

socket.on("online-users", users => {

    users.forEach(userId => {

        const contact = document.querySelector(

            `[data-userid="${userId}"]`

        );

        if (!contact) return;

        contact.dataset.online = "true";

        contact.querySelector(

            ".conversation-status"

        ).textContent = "Online";

    });

});

function updateContactStatus(contact, online) {

    contact.dataset.online = online;

    contact.querySelector(".conversation-status").textContent =
        online ? "Online" : "Offline";

}
socket.on("user-online", ({ userId }) => {

    const contact = document.querySelector(
        `[data-userid="${userId}"]`
    );

    if (!contact) return;

    updateContactStatus(contact, true);

    if (currentChat.receiverId === userId) {

        chatStatus.textContent = "Online";

    }

});

socket.on("user-offline", ({ userId }) => {

    const contact = document.querySelector(
        `[data-userid="${userId}"]`
    );

    if (!contact) return;

    updateContactStatus(contact, false);

    if (currentChat.receiverId === userId) {

        chatStatus.textContent = "Offline";

    }

});

socket.on("connect", () => {

    console.log("Connected:", socket.id);

});

socket.on("disconnect", () => {

    console.log("Disconnected");

});

socket.on("connect_error", err => {

    console.log(err.message);

});

function showWelcome() {

    chatMessages.innerHTML = `
        <div class="welcome">

            <h2>Welcome 👋</h2>

            <p>Select a contact to start chatting.</p>

        </div>
    `;

}

function clearMessages() {

    chatMessages.innerHTML = "";

}

