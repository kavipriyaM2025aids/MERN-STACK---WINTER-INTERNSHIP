import {useContext} from 'react'
import UserContext from './UserContext';

function Profile(){
    const { name, age } = useContext(UserContext);

    return(
    <>
        <h2>HI, {name}..!!</h2>
        <h1>Age: {age}</h1>
        </>
    );
}
export default Profile;