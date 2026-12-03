import bcrypt from 'bcrypt';

const password = 'myPassword123';
async function passwordDemo(){
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("original password:", password);
    console.log("hashed password:", hashedPassword);

    const isMatch = await bcrypt.compare(password, hashedPassword);
    console.log("password match:", isMatch);

    const isMatchWrong = await bcrypt.compare('wrongPassword', hashedPassword);
    console.log("wrong password match:", isMatchWrong);
}
passwordDemo();