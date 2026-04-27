import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";

import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { ROUTES } from "../../lib/constants";
import { useAuthStore } from "../../store/authStore";
import { authService } from "./authService";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

type LoginForm = z.infer<typeof loginSchema>;


export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginForm) => {
    try {
      const data = await authService.login(values);
      setAuth({ user: data.user, accessToken: data.accessToken });
      toast.success("Welcome back.");
      navigate(ROUTES.dashboard);
    } catch {
      toast.error("Login failed. Please check your credentials.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold text-slate-900">Login</h1>
        <p className="text-sm text-slate-600">Access your expense dashboard.</p>
      </div>

      <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <Button type="submit" isLoading={isSubmitting} className="w-full">
          Login
        </Button>
      </form>

      <p className="text-sm text-slate-600">
        New here?{" "}
        <Link className="font-medium text-slate-900 underline" to={ROUTES.register}>
          Create an account
        </Link>
      </p>
    </div>
  );
}

