// Poll System (Server)
import { v4 as uuid } from 'uuid';
import { Poll } from "./poll.js";

export class PollSystem {
    constructor(io) {
        this.io = io; // Socket for communication with admin and user
        this.activePolls = new Map();
    }

    // Set up socket system and run poll system
    runPollSystem() {
        this.io.on("connection", (socket) => {
            const { role } = socket.handshake.auth;
            socket.isAdmin = role === "admin";

            // Add user client to "users" channel
            if (!socket.isAdmin) {
                socket.join("users");
                console.log("Client connected as USER (" + socket.id + ")");
            }
        
            // Admin
            // From admin - Create new poll
            socket.on("createPoll", (pollData, callback) => {
                const pollID = uuid();
                const newPoll = new Poll(pollID, pollData, socket.id);
                this.activePolls.set(pollID, newPoll);

                // To all users - Inform new poll published
                socket.to("users").emit("publishPoll", {
                    id: pollID,
                    question: newPoll.question,
                    voted: false,
                    isRunning: newPoll.isRunning,
                    options: newPoll.options.map(item => ({
                        id: item.id,
                        option: item.option,
                        voted: false
                    }))
                });
                
                // Return new poll to admin
                callback({
                    success: true,
                    poll: newPoll
                });
            });

            // From admin - End running poll
            socket.on("endPoll", (pollID, callback) => {
                const poll = this.activePolls.get(pollID);
                poll.isRunning = false;

                // To all users - Update poll status
                socket.to("users").emit("pollClosed", pollID);

                callback({success: true});
            });

            // From admin - Disconnection
            socket.on("disconnect", () => {
                console.log("Client disconnected: " + socket.id);

                // Remove all polls created by disconnected admin
                if (socket.isAdmin) {
                    const pollsCreated = [...this.activePolls.values()].filter(poll => poll.admin == socket.id).map(poll => poll.id);
                    for (const poll of pollsCreated) {
                        this.activePolls.delete(poll);
                    }

                    // To all users - Update poll statuses
                    socket.to("users").emit("removePolls", pollsCreated);
                }
            });


            // User
            // From user - Return running polls when page loaded
            socket.on("getPolls", (callback) => {

                callback({
                    success: true,
                    polls: [...this.activePolls.values()].filter(poll => poll.isRunning).map(poll => ({
                        id: poll.id,
                        question: poll.question,
                        voted: false,
                        isRunning: poll.isRunning,
                        options: poll.options.map(item => ({
                            id: item.id,
                            option: item.option,
                            voted: false
                        }))
                    }))
                });
            });

            // From user - Receive votes of certain poll from user
            socket.on("submitVote", (pollID, votes, callback) => {
                const poll = this.activePolls.get(pollID);

                // Update vote counts
                for (const vote of votes) {poll.options[parseInt(vote)].addVoteCount();}

                // To poll creator (admin) - Update vote count
                socket.to(poll.admin).emit("receiveVote", poll);

                callback({success: true});
            });

        });
    }
    
}
