'use client'
import Image from "next/image";
import { useForm } from "react-hook-form";
import contactImage from '@/public/images/contactme.png';
import { toast, ToastContainer, Zoom } from "react-toastify";
import { useTheme } from "./ThemeProvider";

export default function ContactMe() {
    const { theme } = useTheme();
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm();

    const onSubmit = async (data) => {
        try {
            const response = await fetch("/api/contactme", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            const result = await response.json();
            if (result.success) {
                toast.success('Message Sent Successfully', {
                    position: "top-center",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: false,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: theme === "dark" ? "dark" : "light",
                    transition: Zoom,
                });
                reset(); // clear form
            } else {
                toast.error('Failed to send message.', {
                    position: "top-center",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: false,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: theme === "dark" ? "dark" : "light",
                    transition: Zoom,
                });
            }
        } catch (error) {
            console.error("Error:", error);
        }
    };



    return (
        <div id='contact' className="grid grid-cols-1 md:grid-cols-3 items-center gap-8 pb-10 px-4">

            {/* Image Section */}
            <div className="flex justify-center md:justify-start">
                <Image
                    src={contactImage}
                    width={500}
                    alt="Contact Image"
                    className="w-full max-w-sm"
                />
            </div>

            {/* Form Section */}
            <div className="md:col-span-2 mt-6 md:mt-0 p-6 bg-gray-100 dark:bg-gray-950 border border-gray-200 dark:border-transparent rounded-2xl shadow-xl text-gray-900 dark:text-white transition-colors">
                <h2 className="text-4xl font-semibold mb-6">Contact Me</h2>

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">

                    {/* Name */}
                    <div>
                        <label className="block mb-1 text-gray-800 dark:text-gray-200">Your Name</label>
                        <input
                            type="text"
                            {...register("name", { required: "Name is required" })}
                            className="w-full p-2 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 focus:outline-none focus:border-red-600"
                        />
                        {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block mb-1 text-gray-800 dark:text-gray-200">Email</label>
                        <input
                            type="email"
                            {...register("email", {
                                required: "Email is required",
                                pattern: {
                                    value: /[^@\s]+@[^@\s]+\.[^@\s]+/,
                                    message: "Enter a valid email",
                                },
                            })}
                            className="w-full p-2 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 focus:outline-none focus:border-red-600"
                        />
                        {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
                    </div>

                    {/* Message */}
                    <div>
                        <label className="block mb-1 text-gray-800 dark:text-gray-200">Message</label>
                        <textarea
                            rows="4"
                            {...register("message", { required: "Message is required" })}
                            className="w-full p-2 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 focus:outline-none focus:border-red-600"
                        ></textarea>
                        {errors.message && <p className="text-red-500 text-sm">{errors.message.message}</p>}
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        className="mt-3 md:w-sm sm:w-full p-2 bg-red-600 hover:bg-red-700 rounded-xl text-white font-semibold cursor-pointer" disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Sending...' : 'Send Message'}
                    </button>
                </form>
            </div>
            <ToastContainer theme={theme === "dark" ? "dark" : "light"} />
        </div>
    );
}
