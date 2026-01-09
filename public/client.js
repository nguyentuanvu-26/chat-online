const socket = io();

function sendMessage() {
    const input = document.getElementById("messageInput");
    const message = input.value;

    if (message.trim() !== "") {
        socket.emit("chat-message", message);
        input.value = "";
    }
}

socket.on("chat-message", (data) => {
    const messages = document.getElementById("messages");
    const div = document.createElement("div");

    div.textContent = data.message;

    // 👇 Nếu là tin mình gửi → bên phải
    if (data.id === socket.id) {
        div.classList.add("my-message");
    } 
    // 👇 Tin người khác → bên trái
    else {
        div.classList.add("other-message");
    }

    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
});

