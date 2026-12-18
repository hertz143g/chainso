// src/app/page.tsx
import AppFrame from "@/components/pair/AppFrame";
import MainScreen from "@/components/pair/MainScreen";

export default function HomePage() {
  return (
    <AppFrame home>
      <MainScreen />
    </AppFrame>
  );
}
