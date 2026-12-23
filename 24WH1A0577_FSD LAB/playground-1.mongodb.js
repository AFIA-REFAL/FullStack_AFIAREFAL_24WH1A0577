// MongoDB CRUD Operations
use("24wh1a0577_db_user");

// Reset the collection before the demonstration.
db.student.deleteMany({});

// CREATE: insert one document.
db.student.insertOne({
    name: "Afia",
    rollNumber: "24-577",
    dept: "Computer Science",
    age: 20
});



// CREATE: insert multiple documents.
db.student.insertMany([
    { name: "Aisha", rollNumber: "24-578", dept: "Computer Science", age: 21 },
    { name: "Rahul", rollNumber: "24-579", dept: "Information Technology", age: 22 },
    { name: "Neha", rollNumber: "24-580", dept: "Computer Science", age: 20 }
]);

// READ: find all documents.
print("All students:");
db.student.find().pretty();


// READ: find one document.
print("Student with rollNumber 24-577:");
db.student.findOne({ rollNumber: "24-577" });

// READ: filter and project fields.
print("Computer Science students:");
db.student.find(
    { dept: "Computer Science" },
    { _id: 0, name: 1, rollNumber: 1 }
).sort({ rollNumber: 1 }).pretty();

// UPDATE: update one document.
db.student.updateOne(
    { rollNumber: "24-577" },
    { $set: { age: 21 } }
);

// UPDATE: update multiple documents.
db.student.updateMany(
    { dept: "Computer Science" },
    { $set: { active: true } }
);

// REPLACE: replace one complete document.
db.student.replaceOne(
    { rollNumber: "24-579" },
    { name: "Rahul Kumar", rollNumber: "24-579", dept: "Information Technology", age: 23 }
);
db.student.updateMany(
    { dept: "Information Technology" },
    { $set: { active: true } }
);  
db.student.updateOne(
    { rollNumber: "24-578" },
    { $set: { active: false } }
);
print("After updates:");
db.student.find().pretty();

// DELETE: delete one document.
db.student.deleteOne({ rollNumber: "24-580" });

// DELETE: delete multiple documents.
db.student.deleteMany({ dept: "Information Technology" });

print("After deletions:");
db.student.find().pretty();
