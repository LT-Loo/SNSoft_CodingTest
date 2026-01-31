import { Option } from "./option.js";

// Store questions and options
export class Poll {
    constructor(id, pollData, admin) {
        this.id = id;
        this.admin = admin;
        this.question = pollData.question;
        this.isRunning = true;
        this.options = [];

        for (const [i, value] of pollData.options.entries()) {
            this.options.push(new Option(i, value));
        }
    }
}