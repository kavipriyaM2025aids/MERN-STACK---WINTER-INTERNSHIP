function Tasklist() {
    const tasks = [
        {
            id: 1,
            name: "Title1",
            message: "Title1 is shown",
            age: 19,
        },
        {
            id: 2,
            name: "Title2",
            message: "Title2 is shown",
            age: 20,
        },
        {
            id: 3,
            name: "Title3",
            message: "Title3 is shown",
            age: 21,
        }
    ];

    return (
        <>
            <h1>Task List</h1>

            {tasks.map((task) => (
                <div key={task.id}>
                    <h2>{task.name}</h2>
                    <p>{task.message}</p>
                    <p>Age: {task.age}</p>
                </div>
            ))}
        </>
    );
}

export default Tasklist;