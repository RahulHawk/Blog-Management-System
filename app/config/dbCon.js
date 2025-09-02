const mongoose = require("mongoose");

const dbCon = async() => {
    try{
        const db = await mongoose.connect(process.env.MONGO_URL);
        if(db){
            console.log("Database connected");
        }else{
            console.log("Database not connected");
        }
    }catch(error){
        console.log(error)
    }
}

module.exports = dbCon;