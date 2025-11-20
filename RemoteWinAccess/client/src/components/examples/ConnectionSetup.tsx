import ConnectionSetup from "../ConnectionSetup";

export default function ConnectionSetupExample() {
  return (
    <div className="h-screen">
      <ConnectionSetup
        onConnect={(config) => console.log("Connect clicked with config:", config)}
      />
    </div>
  );
}
