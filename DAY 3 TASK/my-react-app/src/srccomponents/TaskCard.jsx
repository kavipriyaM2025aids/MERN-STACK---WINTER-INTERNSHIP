import { Card, CardContent } from "@/components/ui/card"

function TaskCard({ name, message, age }) {
return(
    <>
    <Card>
        <CardContent>
        <h2>{name}</h2>
        <p>{message}</p>
        <p>Age: {age}</p>
        </CardContent>
    </Card>
    </>
)
}
export default TaskCard