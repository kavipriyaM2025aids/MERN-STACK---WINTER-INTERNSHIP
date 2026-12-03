import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// 1. Create Zod Schema
const studentSchema = z.object({
  name: z.string().min(3, "Name must contain at least 3 characters"),
  email: z.string().email("Enter a valid email"),
  age: z.number({ error: "Age must be a number" }),
  password: z.string().min(8, "Password must contain at least 8 characters"),
});

function FormComponents() {

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(studentSchema),
  });

  // 3. Submit Function
  const onSubmit = (data) => {
    console.log("Student Details:", data);
    alert("Registration Successful!");
  };

  // 4. UI
  return (
    <div>
      <h2>Student Registration</h2>

      <form onSubmit={handleSubmit(onSubmit)}>

        {/* Name */}
        <label>Name:</label>
        <input type="text" {...register("name")} />
        <p>{errors.name?.message}</p>

        {/* Email */}
        <label>Email:</label>
        <input type="email" {...register("email")} />
        <p>{errors.email?.message}</p>

        {/* Age */}
        <label>Age:</label>
        <input type="number" {...register("age", { valueAsNumber: true })} />
        <p>{errors.age?.message}</p>

        {/* Password */}
        <label>Password:</label>
        <input type="password" {...register("password")} />
        <p>{errors.password?.message}</p>

        <button type="submit">Register</button>

      </form>
    </div>
  );
}

export default FormComponents;