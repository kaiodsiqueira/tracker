import SettingsSection from "./components/backup-and-settings/Section";
import PrintableAnnotationsSection from "./components/printable-annotations/Section";
import CardSimulatorSection from "./components/section-card-simulator/Section";
import RemindersSection from "./components/section-reminders/Section";
import RentSection from "./components/section-rent-simulator/Section";
import ToilSection from "./components/toil/ToilSection";
import { getPersistentStorage } from "./lib/utility";

function App() {
	const hideManagementSections = getPersistentStorage(
		"hide-centralized-management-sections",
	);

	return (
		<main className="bg-neutral-100 flex flex-col gap-4 px-1 sm:px-10 py-5">
			{!hideManagementSections && <RemindersSection />}
			<RentSection />
			<CardSimulatorSection />
			<PrintableAnnotationsSection />
			{!hideManagementSections && <ToilSection />}
			<SettingsSection />

			<footer className="w-full border-t px-20 py-5 flex justify-center text-[5px]">
				<p className="opacity-50">
					Sistema feito por <b>@kaiodsiqueira</b> para <b>@nildo_celular_</b>
				</p>
			</footer>
		</main>
	);
}

export default App;
