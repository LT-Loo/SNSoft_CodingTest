// Q4
class Employee {

    constructor(name, id) {
        this.name = name;
        this.id = id;
        this.manager = null;
        this.directReports = [];
    }

    setManager(manager) {
        this.manager = manager;
        manager.addDirectReport(this);
    }

    addDirectReport(employee) {
        this.directReports.push(employee);
    }

    getAllReports() {

        var reports = [];
        var queue = this.directReports;

        while (queue.length > 0) {
            var current = queue.shift();
            reports.push(current);
            for (var report of current.directReports) {
                queue.push(report);
            }
        }

        return reports;
    }
    
}

var CEO = new Employee("CEO", 1);
var e1 = new Employee("e1", 2);
var e2 = new Employee("e2", 3);
var e3 = new Employee("e3", 4);
var e4 = new Employee("e4", 5);
var e5 = new Employee("e5", 6);
var e6 = new Employee("e6", 7);

e1.setManager(CEO);
e2.setManager(e1);
e3.setManager(e1);
e4.setManager(e2);
e5.setManager(e2);
e6.setManager(e3);

output = "";
for (var report of e1.getAllReports()) {
    output += report.name + " ";
}
console.log(output);