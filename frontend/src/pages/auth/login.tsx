/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ArrowRight,
  AtSign,
  Coins,
  Eye,
  EyeOff,
  KeyRound,
  Loader,
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { login } from "@/lib/api";
import Logo from "@/components/Logo";
import { useState } from "react";
import { type LoginFormValues, loginSchema } from "@/validations/auth.schema";
import FormError from "@/components/FormError";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const navigate = useNavigate();

  const { mutate, isPending } = useMutation({
    mutationFn: login,
  });

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleValidationErrors = (
    errorsFromApi: { field: string; message: string }[]
  ) => {
    const formFields: (keyof LoginFormValues)[] = ["email", "password"];
    const fieldsErrors: Partial<Record<keyof LoginFormValues, string>> = {};

    errorsFromApi.forEach((error) => {
      const fieldKey = error.field as keyof LoginFormValues;

      if (formFields.includes(fieldKey) && !(fieldKey in fieldsErrors)) {
        fieldsErrors[fieldKey] = error.message;
      }
    });

    Object.entries(fieldsErrors).forEach(([field, message]) => {
      form.setError(field as keyof LoginFormValues, { message });
    });
  };

  const onSubmit = (values: LoginFormValues) => {
    setFormError("");
    mutate(values, {
      onSuccess: () => {
        navigate("/");
      },
      onError: (error: any) => {
        if (error?.errorCode === "VALIDATION_ERROR") {
          handleValidationErrors(error.errors);
        } else {
          setFormError(error?.message);
        }
      },
    });
  };

  return (
    <main className="w-full min-h-[590px] h-auto max-w-full pt-10">
      <div className="w-full h-full p-5 rounded-md">
        <div className="flex h-[60px] items-center">
          <Logo />
          <div className="ml-2 flex gap-2 items-center text-xl tracking-[-0.16px] text-black dark:text-[#fcfdffef] font-bold mb-0 cursor-default">
            Moroccoin <Coins className="w-6 h-6 text-yellow-500" />
          </div>
        </div>

        <h1 className="text-xl tracking-[-0.16px] dark:text-[#fcfdffef] font-bold mb-1.5 mt-8 text-center sm:text-left">
          Log in to Moroccoin
        </h1>
        <p className="mb-8 text-center sm:text-left text-base dark:text-[#f1f7feb5] font-normal">
          Don't have an account?{" "}
          <Link className="text-primary font-medium" to="/signup">
            Sign up
          </Link>
          .
        </p>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="mb-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      Email
                    </FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input
                          placeholder="john.doe@example.com"
                          {...field}
                          className="peer rounded-md border px-10 text-sm transition-colors duration-300"
                        />
                      </FormControl>
                      <AtSign className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground peer-focus:text-foreground" />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="mb-4">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => {
                  const handleTogglePassword = () => {
                    setShowPassword((prev) => !prev);
                  };
                  return (
                    <FormItem>
                      <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                        Password
                      </FormLabel>
                      <div className="relative">
                        <FormControl>
                          <Input
                            autoComplete="off"
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••••••"
                            {...field}
                            className="peer rounded-md border px-10 text-sm transition-colors duration-300"
                          />
                        </FormControl>
                        <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground peer-focus:text-foreground" />

                        <button
                          type="button"
                          className="absolute right-2 top-1/2 -translate-y-1/2 transform"
                          onClick={handleTogglePassword}
                        >
                          {showPassword ? (
                            <Eye className="size-4 text-primary" />
                          ) : (
                            <EyeOff className="size-4" />
                          )}
                        </button>
                      </div>

                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
            </div>
            <div className="mb-4 flex w-full items-center justify-end">
              <Link
                className="text-sm dark:text-white"
                to={`/forgot-password?email=${form.getValues().email}`}
              >
                Forgot your password?
              </Link>
            </div>

            <FormError className="mb-4" message={formError} />
            <Button
              className="w-full text-[15px] h-[40px] text-white font-semibold"
              disabled={isPending}
              type="submit"
            >
              {isPending && <Loader className="animate-spin" />}
              Sign in
              <ArrowRight />
            </Button>

            <div className="mb-6 mt-6 flex items-center justify-center">
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#eee] dark:bg-[#d6ebfd30]"
                data-orientation="horizontal"
                role="separator"
              ></div>
              <span className="mx-4 text-xs dark:text-[#f1f7feb5] font-normal">
                OR
              </span>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#eee] dark:bg-[#d6ebfd30]"
                data-orientation="horizontal"
                role="separator"
              ></div>
            </div>
          </form>
        </Form>
        <Button variant="outline" className="w-full h-[40px]">
          Email magic link
        </Button>
        <p className="text-xs dark:text-slate- font-normal mt-7">
          By signing in, you agree to our{" "}
          <a className="text-primary hover:underline" href="#">
            Terms of Service
          </a>{" "}
          and{" "}
          <a className="text-primary hover:underline" href="#">
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </main>
  );
}
