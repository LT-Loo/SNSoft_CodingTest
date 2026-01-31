// To create choices in poll
export class Option {
    constructor(id, option) {
        this.id = id;
        this.option = option;
        this.voteCount = 0;
    }

    getOptionID() {return this.id;}

    getOption() {return this.option;}

    addVoteCount() {this.voteCount++;}

    getVoteCount() {return this.voteCount;}
}