// To manage user

// Establish socket connection with user role
const socket = io("/", {auth: {role: "user"}});

const listContainerDiv = document.getElementById("poll-list-container");
const pollList = document.getElementById("poll-list");
const currPollDiv = document.getElementById("current-poll");
const votingForm = document.getElementById("voting-form");
const voteResult = document.getElementById("vote-result");

var polls;
var currPoll;

// Button clicked - Return to home page
document.getElementById("exit-btn").addEventListener("click", () => {
    window.location.href = "/";
});

// Voting Form
votingForm.addEventListener("submit", (e) => {
    e.preventDefault();

    // Retrieve voting data from form
    const votes = new FormData(votingForm).getAll("options[]");

    // To server - Submit voting data
    socket.emit("submitVote", currPoll.id, votes, (res) => {
        if (!res.success) {console.log("Failed to submit vote");}
        else {
            console.log("Vote successfully submitted.");

            // Update vote status
            currPoll.voted = true;
            document.getElementById(currPoll.id).prepend("[VOTED] ");
            
            for (const vote of votes) {
                currPoll.options[parseInt(vote)].voted = true;
            }

            // Update poll content section
            showCurrPollState();
        }
    });
});

// Button Clicked - Return to poll list from specific poll content
document.getElementById("back-btn").addEventListener("click", () => {
    listContainerDiv.hidden = false;
    currPollDiv.hidden = true;
});

// Socket
// To server - Get active polls data when page first loaded
socket.emit("getPolls", (res) => {
    if (!res.success) {console.log("Failed to access poll list.")}
    else {
        polls = new Map();
        for (const poll of res.polls) {
            polls.set(poll.id, poll);
            pollList.appendChild(createPollItem(poll)); // Update poll list
        }
    }
});

// From server - Receive new poll data and update poll list
socket.on("publishPoll", (poll) => {
    polls.set(poll.id, poll);
    pollList.prepend(createPollItem(poll));
});

// From server - Get notified for running poll ending and update poll list
socket.on("pollClosed", (pollID) => {
    const poll = polls.get(pollID);
    poll.isRunning = false;
    document.getElementById(pollID).prepend("[ENDED] ");
});

// From server - Remove deactivated polls (Admin disconnected) and update poll list
socket.on("removePolls", (pollsToRemove) => {
    for (const poll of pollsToRemove) {
        const pollListItem = document.getElementById(poll);
        pollListItem.prepend("[TERMINATED] ");
        document.getElementById("enterBtn-" + poll).remove();
        polls.delete(poll);
    }
});

// Functions
// Create poll item for poll list
function createPollItem(poll) {
    const li = document.createElement("li");
    li.innerHTML = poll.question;
    li.id = poll.id;

    // Enter button to view poll details
    const enterBtn = document.createElement("button");
    enterBtn.type = "button";
    enterBtn.id = "enterBtn-" + poll.id;
    enterBtn.innerHTML = "Enter";
    enterBtn.addEventListener("click", () => {
        currPoll = polls.get(poll.id);
        listContainerDiv.hidden = true;
        currPollDiv.hidden = false;
        showCurrPollState();
    });
    
    li.appendChild(enterBtn);
    
    return li;
}

// Display poll details
function showCurrPollState() {
    const pollTitle = document.getElementById("poll-title");
    const optionListTitle = document.getElementById("option-list-title");
    const note = document.getElementById("note");
    
    document.getElementById("question").innerHTML = currPoll.question;

    // If poll is running and no votes are casted
    if (!currPoll.voted && currPoll.isRunning) {
        pollTitle.innerHTML = "Welcome! Place your vote now!"
        optionListTitle.innerHTML = "Options:";
        note.hidden = false;
        votingForm.hidden = false;
        voteResult.hidden = true;

        // Create checkbox list for options
        const optionList = document.getElementById("option-list");
        optionList.innerHTML = "";
        for (const option of currPoll.options) {
            const input = document.createElement("input");
            input.type = "checkbox";
            input.name = "options[]";
            input.id = "option-" + option.id.toString();
            input.value = option.id;
            
            const label = document.createElement("label");
            label.innerHTML = option.option;
            label.for = input.id

            const div = document.createElement("div");
            div.appendChild(input);
            div.appendChild(label);

            optionList.appendChild(div);
        }
    } else { // If poll is ended
        if (!currPoll.isRunning && !currPoll.voted) {
            pollTitle.innerHTML = "Poll Closed.";
            optionListTitle.innerHTML = "Options:";
        } else {
            pollTitle.innerHTML = "Voting Completed.";
            optionListTitle.innerHTML = "Your Votes:";
        }
        note.hidden = true;
        votingForm.hidden = true;
        voteResult.hidden = false;

        // Create vote result table
        const resultTable = document.getElementById("result-table");
        resultTable.innerHTML = "";
        for (const option of currPoll.options) {
            const item = document.createElement("tr");
            
            const vote = document.createElement("td");
            vote.innerHTML = option.voted ? "&#9989" : "";

            const context = document.createElement("tr");
            context.innerHTML = option.option;

            item.appendChild(vote);
            item.appendChild(context);
            resultTable.appendChild(item);
        }
    }
}



