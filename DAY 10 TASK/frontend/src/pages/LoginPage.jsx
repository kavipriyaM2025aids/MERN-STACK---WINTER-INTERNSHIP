import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../hooks/useAuth";
import { SystemBanner } from "../components/SystemBanner";
import { loginSchema, registerSchema } from "../utils/validators";

export function LoginPage() {
  const { login, register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(isRegister ? registerSchema : loginSchema),
    defaultValues: { name: "", email: "", password: "" }
  });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      if (isRegister) {
        await registerAccount(values);
      } else {
        await login({ email: values.email, password: values.password });
      }
      navigate("/");
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          (err.request
            ? "Unable to connect to the backend server. Please ensure the backend is running."
            : "Unable to sign in")
      );
    }
  };

  const toggleMode = () => {
    setIsRegister((prev) => !prev);
    setServerError("");
    reset({ name: "", email: "", password: "" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f7fb]">
      <SystemBanner />

      <main className="grid flex-1 place-items-center p-5">
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
        >
          <div className="mb-7 text-center">
            <h1 className="text-3xl font-black tracking-tight text-[#203e60]">PulseWorks AI</h1>
            <p className="mt-1.5 text-sm text-slate-500">
              {isRegister ? "Create your secure workspace account" : "Your secure team workspace"}
            </p>
          </div>

          {isRegister && (
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium text-slate-700">Name</label>
              <input
                type="text"
                placeholder="Alex Morgan"
                {...register("name")}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#203e60]"
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>
          )}

          <div className="mb-4">
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              placeholder="name@college.edu"
              {...register("email")}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#203e60]"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div className="mb-3">
            <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              {...register("password")}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#203e60]"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
            )}
          </div>

          {serverError && <p className="mb-3 text-sm font-medium text-red-600">{serverError}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 w-full rounded-lg bg-[#203e60] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#142d49] disabled:opacity-50"
          >
            {isSubmitting ? "Please wait..." : isRegister ? "Create account" : "Log in"}
          </button>

          <p className="mt-5 text-center text-sm text-slate-500">
            {isRegister ? "Already have an account?" : "New here?"}{" "}
            <button
              type="button"
              onClick={toggleMode}
              className="font-semibold text-blue-700 hover:underline"
            >
              {isRegister ? "Log in" : "Create a workspace"}
            </button>
          </p>
        </form>
      </main>
    </div>
  );
}
