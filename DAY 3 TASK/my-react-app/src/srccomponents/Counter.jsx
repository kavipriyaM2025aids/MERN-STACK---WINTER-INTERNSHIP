import { useEffect } from 'react';
function Counter() {

    useEffect(() => {
        console.log('Hi from Effect');

        const timer = setInterval(() => {
            console.log('Hi from Interval');
        }, 3000);

        return () => {
            clearInterval(timer);
            console.log('timer stopped');
        };

    }, []);

    return (
        <>
            <h1>HI</h1>
<h2> timer is running</h2>
        </>
    );
}

export default Counter;