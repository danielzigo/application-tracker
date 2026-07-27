import type { Route } from "./+types/home";
import db from "~/lib/db.server";
import { redirect } from "react-router";
import ApplicationsPage from "~/components/ApplicationsPage";

// Runs on the server, on every GET request to /applications
export async function loader() {
	const applications = db
		.prepare("SELECT * FROM applications ORDER BY created_at DESC")
		.all();
	return { applications };
}

// Runs on the server, whenever a form on this route POSTs
export async function action({ request }: Route.ActionArgs) {
	const formData = await request.formData();
	const intent = formData.get("intent");
	let flash = "";

	switch (intent) {
		case "create":
			const company = formData.get("company");
			const role = formData.get("role");

			if (
				typeof company !== "string" ||
				typeof role !== "string" ||
				company.trim() === "" ||
				role.trim() === ""
			) {
				return { error: "Company and role are required." };
			}

			db.prepare(
				"INSERT INTO applications (company, role) VALUES (?, ?)"
			).run(company.trim(), role.trim());
			flash = "created";
			break;

		case "edit":
			const editId = formData.get("id");
			const editCompany = formData.get("company");
			const editRole = formData.get("role");

			if (
				typeof editCompany !== "string" ||
				typeof editRole !== "string" ||
				editCompany.trim() === "" ||
				editRole.trim() === ""
			) {
				return { error: "Company and role are required." };
			}

			db.prepare(
				"UPDATE applications SET company = ?, role = ? WHERE id = ?"
			).run(editCompany.trim(), editRole.trim(), editId);
			flash = "edited";
			break;

		case "update-status":
			const updateId = formData.get("id");
			const status = formData.get("status");
			db.prepare(
				"UPDATE applications SET status = ? WHERE id = ?"
			).run(status, updateId);
			flash = "status-updated";
			break;

		case "delete":
			const deleteId = formData.get("id");
			db.prepare("DELETE FROM applications WHERE id = ?").run(deleteId);
			break;
	}

	return redirect(`/${flash ? `?flash=${flash}` : ""}`);
}

// This route's only remaining job is to render the shared page component.
// The loader/action above stay here — home.tsx re-exports them rather
// than duplicating this logic.
export default function Applications() {
	return <ApplicationsPage />;
}