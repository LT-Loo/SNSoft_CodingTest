// Manager admin

// Establish socket connection with admin role
const socket = io("/", {auth: {role: "admin"}});

var polls = new Map();
var currShowing;

const createPollEl = document.getElementById("create-poll");
const pollEl = document.getElementById("poll-content");
const pollForm = document.getElementById("poll-form");
const pollList = document.getElementById("poll-list");

// Button clicked - Return to home page
document.getElementById("exit-btn").addEventListener("click", () => {
    window.location.href = "/";
});

// Button clicked - Show poll form
document.getElementById("create-poll-btn").addEventListener("click", () => {
    createPollEl.hidden = false;
});

// Button clicked - Add option input field in option list
document.getElementById("add-option-btn").addEventListener("click", () => {
    const li = document.createElement("li");
    const input = document.createElement("input");
    input.type = "text";
    input.name = "options[]";
    input.required = true;
    li.appendChild(input);

    // Delete button to delete corresponding option
    const remove = document.createElement("button");
    remove.type = "button";
    remove.innerHTML = "Delete";
    remove.addEventListener("click", () => {
        remove.parentElement.remove();
    });
    li.appendChild(remove);

    document.getElementById("option-list-form").appendChild(li);
});

// New Poll Form - Submit poll form to create new poll
pollForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    // Retrieve input data
    const pollData = new FormData(pollForm);
    const newPoll = {
        question: pollData.get("question"),
        options: pollData.getAll("options[]")
    };

    // To server - Send input data and receive new poll data
    socket.emit("createPoll", newPoll, (res) => {
        if (!res.success) {console.log("Failed to create poll.");}
        else { 
            console.log("Poll successfully created and published.");

            // Add new data input map and update dynamic poll list
            polls.set(res.poll.id, res.poll);
            updatePollList(res.poll);

            // Close form and clear inputs
            createPollEl.hidden = true;
            pollForm.reset();

            // Display new poll detail
            updatePollContent(res.poll.id);
            pollEl.hidden = false;
        }
    });
});

// Button clicked - Close poll form
document.getElementById("close-poll-form").addEventListener("click", () => {
    createPollEl.hidden = true;
});

// Button clicked - End running poll
document.getElementById("end-poll").addEventListener("click", () => {
    const poll = polls.get(currShowing);
    poll.isRunning = false;

    // To server - Inform server that poll is ended
    socket.emit("endPoll", currShowing, (res) => {
        if (!res.success) {console.log("Failed to end poll.")}
        else {
            // Update poll content section and poll list
            console.log("Poll successfully ended.")
            updatePollContent(poll.id);
            document.getElementById(poll.id).prepend("[ENDED] ");
        }
    });
});

// Button clicked - Close poll content section
document.getElementById("close-poll").addEventListener("click", () => {
    pollEl.hidden = true;
});

// Socket
// From server - Receive vote and update poll data
socket.on("receiveVote", (poll) => {
    polls.set(poll.id, poll);
    if (currShowing == poll.id) {
        updatePollContent(poll.id);
    }
});

// Function
// Update poll list with new created poll
function updatePollList(poll) {
    const noPollNotice = document.getElementById("no-poll-notice");

    if (polls.length == 0) { // If no poll
        pollList.innerHTML = "";
        noPollNotice.hidden = false;
    } else { // If one or more polls exist
        noPollNotice.hidden = true;
        const li = document.createElement("li");
        li.id = poll.id;
        li.innerHTML = poll.question;

        // View Button to open and view poll details
        const viewBtn = document.createElement("button");
        viewBtn.type = "button";
        viewBtn.innerHTML = "View";
        viewBtn.addEventListener("click", () => {
            updatePollContent(li.id);
        });
        li.appendChild(viewBtn);

        pollList.prepend(li);
    }
}

// Update poll content section
function updatePollContent(pollID) {
    const poll = polls.get(pollID);

    if (currShowing != pollID) {currShowing = pollID;}

    // Poll status and question
    document.getElementById("poll-status").innerHTML = poll.isRunning ? "Poll Running" : "Poll Ended";
    document.getElementById("question").innerHTML = poll.question;
            
    // Result table
    const resultTable = document.getElementById("result-table");
    resultTable.querySelectorAll(".voteData").forEach(el => el.remove());
    for (const option of poll.options) {
        const tr = document.createElement("tr");
        tr.id = "option-" + option.id.toString();
        tr.classList.add("voteData");
        
        const ind = document.createElement("td");
        ind.innerHTML = option.id + 1;
        
        const content = document.createElement("td");
        content.innerHTML = option.option;
        
        const voteCount = document.createElement("td");
        voteCount.id = "votecount-" + option.id.toString();
        voteCount.innerHTML = option.voteCount;
        
        tr.appendChild(ind);
        tr.appendChild(content);
        tr.appendChild(voteCount);
        resultTable.appendChild(tr);
    }

    // End Poll Button to end running poll
    const endPollBtn = document.getElementById("end-poll");
    if (poll.isRunning) {endPollBtn.hidden = false;}
    else {endPollBtn.hidden = true;}

    pollEl.hidden = false; // Show section
}

