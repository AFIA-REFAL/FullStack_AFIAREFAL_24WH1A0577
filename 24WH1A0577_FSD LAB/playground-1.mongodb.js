use ("24wh1a0577_db_user");
db.student.insertOne({
    "name": "Afia",
    "RollNumber": "24-577",
    "dept": "Computer Science",
});
db.student.find().pretty();
