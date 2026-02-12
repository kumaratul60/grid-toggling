import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { Grid as UpgradeApp } from "./UpgrateApp";
import { Grid as UpgradePRApp } from "./UpgradePauseResume";
import { Grid as TimreGrid } from "./GridTimer";
import { Grid as TimreGridWithOutReducer } from "./GridTimerWithoutReducer";

const rootElement = document.getElementById("root");
const root = createRoot(rootElement);

root.render(
  <StrictMode>
    {/* <App /> */}
    {/* <UpgradeApp /> */}
    {/* <UpgradePRApp /> */}
    <TimreGrid />
    {/* <TimreGridWithOutReducer /> */}
  </StrictMode>
);
