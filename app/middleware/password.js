const bcrypt = require("bcryptjs");

const HashedPassword = (password) => {
    try{
        const salt = 10;
        const hashedPassword = bcrypt.hashSync(password, salt);
        return hashedPassword;
    }catch(err){
        console.log(err);
    }
}

const comparePassword = (password, hashedPassword) => {
    try{
        return bcrypt.compareSync(password, hashedPassword);
    }catch(err){
        console.log(err);
    }
}

module.exports = {HashedPassword, comparePassword};