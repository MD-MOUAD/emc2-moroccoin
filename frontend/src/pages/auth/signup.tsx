/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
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
import {
  ArrowRight,
  AtSign,
  Check,
  Coins,
  Eye,
  EyeOff,
  KeyRound,
  Loader,
  MailCheckIcon,
  UserRound,
} from "lucide-react";
import Logo from "@/components/Logo";
import { useMutation } from "@tanstack/react-query";
import { register } from "@/lib/api";
import {
  type RegisterFormValues,
  registerSchema,
} from "@/validations/auth.schema";
import FormError from "@/components/FormError";

export default function SignUp() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { mutate, isPending } = useMutation({
    mutationFn: register,
  });

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const handleValidationErrors = (
    errorsFromApi: { field: string; message: string }[]
  ) => {
    const formFields: (keyof RegisterFormValues)[] = [
      "name",
      "email",
      "password",
      "confirmPassword",
    ];
    const fieldsErrors: Partial<Record<keyof RegisterFormValues, string>> = {};

    errorsFromApi.forEach((error) => {
      const fieldKey = error.field as keyof RegisterFormValues;

      if (formFields.includes(fieldKey) && !(fieldKey in fieldsErrors)) {
        fieldsErrors[fieldKey] = error.message;
      }
    });

    Object.entries(fieldsErrors).forEach(([field, message]) => {
      form.setError(field as keyof RegisterFormValues, { message });
    });
  };

  const onSubmit = (values: RegisterFormValues) => {
    mutate(values, {
      onSuccess: () => {
        setIsSubmitted(true);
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
    <>
      <main className="w-full min-h-[590px] h-auto max-w-full pt-10">
        {!isSubmitted ? (
          <div className="w-full p-5 rounded-md">
            <div className="flex h-[60px] items-center">
              <Logo />
              <div className="ml-2 flex gap-2 items-center text-xl tracking-[-0.16px] text-black dark:text-[#fcfdffef] font-bold mb-0 cursor-default">
                Moroccoin <Coins className="w-6 h-6 text-yellow-500" />
              </div>
            </div>

            <h1 className="text-xl tracking-[-0.16px] dark:text-[#fcfdffef] font-bold mb-1.5 mt-8 text-center sm:text-left">
              Create a Moroccoin account
            </h1>
            <p className="mb-6 text-center sm:text-left text-base dark:text-[#f1f7feb5] font-normal">
              Already have an account?{" "}
              <Link className="text-primary font-medium" to="/login">
                Sign in
              </Link>
              .
            </p>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="mb-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold">Name</FormLabel>
                        <div className="relative">
                          <FormControl className="-mt-1">
                            <Input
                              autoComplete="on"
                              placeholder="John Doe"
                              className="peer rounded-md border px-10 text-sm transition-colors duration-300"
                              type="text"
                              {...field}
                            />
                          </FormControl>
                          <UserRound className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground peer-focus:text-foreground" />
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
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
                      const togglePassword = () => {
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
                              onClick={togglePassword}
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

                <div className="mb-4">
                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => {
                      const toggleConfirmPassword = () => {
                        setShowConfirmPassword((prev) => !prev);
                      };
                      return (
                        <FormItem>
                          <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                            Confirm Password
                          </FormLabel>
                          <div className="relative">
                            <FormControl>
                              <Input
                                autoComplete="off"
                                type={showConfirmPassword ? "text" : "password"}
                                placeholder="••••••••••••"
                                {...field}
                                className="peer rounded-md border px-10 text-sm transition-colors duration-300"
                              />
                            </FormControl>
                            <Check className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground peer-focus:text-foreground" />

                            <button
                              type="button"
                              className="absolute right-2 top-1/2 -translate-y-1/2 transform"
                              onClick={toggleConfirmPassword}
                            >
                              {showConfirmPassword ? (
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
                <Button
                  className="w-full text-[15px] h-[40px]  text-white font-semibold"
                  disabled={isPending}
                  type="submit"
                >
                  {isPending && <Loader className="animate-spin" />}
                  Create account
                  <ArrowRight />
                </Button>

                <div className="mb-4 mt-4 flex items-center justify-center">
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
                <FormError className="mb-4" message={formError} />
              </form>
            </Form>
            <Button variant="outline" className="w-full h-[40px]">
              Email magic link
            </Button>
            <p className="text-xs font-normal mt-4">
              By signing up, you agree to our{" "}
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
        ) : (
          <div className="w-full h-[80vh] flex flex-col gap-2 items-center justify-center rounded-md">
            <div className="size-[48px]">
              <MailCheckIcon size="48px" className="animate-bounce" />
            </div>
            <h2 className="text-xl tracking-[-0.16px] dark:text-[#fcfdffef] font-bold">
              Check your email
            </h2>
            <p className="mb-2 text-center text-sm text-muted-foreground dark:text-[#f1f7feb5] font-normal">
              We just sent a verification link to {form.getValues().email}.
            </p>
            <Link to="/login">
              <Button className="h-[40px]">
                Go to login
                <ArrowRight />
              </Button>
            </Link>
          </div>
        )}
      </main>
    </>
  );
}
