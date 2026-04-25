import { redirect } from "next/navigation";

export default function Home() {
  // 重定向到试衣页面
  redirect("/tryon");
  return null;
}