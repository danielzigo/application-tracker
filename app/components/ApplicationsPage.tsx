import { useEffect, useRef, useState } from "react";
import { Form, useLoaderData, useActionData, useNavigation, useSearchParams } from "react-router";
import type { loader, action } from "~/routes/home";
import {
	Container,
	Stack,
	Paper,
	Typography,
	TextField, 
	Button, 
	NativeSelect,
	FormControl,
	Table,
	TableHead,
	TableBody,
	TableRow,
	TableCell,
	Alert,
	Snackbar,
	Box,
} from "@mui/material";
import DeleteButtonWithConfirm from "~/components/DeleteButtonWithConfirm";

// necessary comment here
const flashMessages: Record<string, string> = {
	created: "Application added.",
	edited: "Company/role edited.",
	"status-updated": "Status updated.",
};

export default function ApplicationsPage() {
	const { applications } = useLoaderData<typeof loader>();
	const actionData = useActionData<typeof action>();
	const navigation = useNavigation();
	const formRef = useRef<HTMLFormElement>(null);
	const [searchParams, setSearchParams] = useSearchParams();

	const isSubmitting = navigation.state === "submitting";
	const hasSubmitted = useRef(false);
	const flash = searchParams.get("flash");

	const [successOpen, setSuccessOpen] = useState(false);
	const [errorOpen, setErrorOpen] = useState(false);

	useEffect(() => {
		if (flash) setSuccessOpen(true);
	}, [flash]);

	useEffect(() => {
		if (actionData?.error) setErrorOpen(true);
	}, [actionData?.error]);

	// this function declaration is available throughout the component...
	function closeSuccess() {
		setSuccessOpen(false);

		setSearchParams((prev) => {
			const next = new URLSearchParams(prev);
			next.delete("flash");
			return next;
		}, { replace: true });
	}

	useEffect(() => {
		if (isSubmitting) hasSubmitted.current = true;
	}, [isSubmitting]);

	// Effect to clear form fields after a successful create (when JS is enabled).
	// 
	// React Router does a client-side re-render after the action
	// redirects — the <input> DOM nodes are never torn down, so the values
	// they hold would otherwise stick around. 
	// 
	// This effect watches for a successful submission and resets the form manually.
	// 
	// No fix is needed if JS is disabled. In this case, a full-page reload
	// happens on redirect, which clears form fields naturally anyway.
	useEffect(() => {
		if (hasSubmitted.current && !isSubmitting && !actionData?.error) {
			// Blur whatever's focused before resetting. Some browsers (Chrome
			// included) won't visually clear a field via form.reset() if that
			// field currently has focus — e.g. when the form was submitted by
			// pressing Enter from inside a text field, rather than by clicking
			// the submit button (which naturally moves focus away first).
			(document.activeElement as HTMLElement)?.blur();
			formRef.current?.reset();
			hasSubmitted.current = false;
		}
	}, [isSubmitting]);

	return (
		<Container maxWidth="md" sx={{ py: 4 }}>
			<Stack spacing={2}>
				<Paper sx={{ p: 3 }}>
					<Form method="post" ref={formRef} data-testid="create-form">
						<input type="hidden" name="intent" value="create" />
						{/* Error display from action */}
						{actionData?.error && (
							<p style={{ color: "red" }}>{actionData.error}</p>
						)}
						<Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
							<TextField 
								name="company"
								label="Company"
								placeholder="Company" 
								variant="outlined" 
								required 
								size="small"
							/>
							<TextField 
								name="role"
								label="Role"
								placeholder="Role"
								variant="outlined"
								required
								size="small"
							/>
							<Button type="submit" variant="contained" >Add</Button>
						</Stack>
					</Form>
					<Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
						Add an application: provide the company and role, then click "Add" or press Enter.
					</Typography>
				</Paper>

				<Paper sx={{ p: 2 }}>
					<Table>
						<caption>The default status is "applied", after adding an application. Update the status to reflect the application's current stage.</caption>
						<TableHead sx={{ mb: 1 }}>
							<TableRow>
								<TableCell>Company</TableCell>
								<TableCell>Role</TableCell>
								<TableCell>Status</TableCell>
								<TableCell>Actions</TableCell>
							</TableRow>
						</TableHead>
						<TableBody sx={{ pt: 1, mt: 1 }}>
							{applications.map((app: any) => (
								<TableRow key={app.id}>
									{/* edit form */}
									<TableCell colSpan={2} sx={{ borderBottom: "none" }}>
										<Form method="post" style={{ display: "flex", gap: 8, alignItems: "center" }}>
											<input type="hidden" name="intent" value="edit" />
											<input type="hidden" name="id" value={app.id} />
											<TextField
												name="company"
												defaultValue={app.company}
												size="small"
												label="Company"
											/>
											<TextField
												name="role"
												defaultValue={app.role}
												size="small"
												label="Role"
											/>
											<Button type="submit" variant="outlined" size="small">
												Save
											</Button>
										</Form>
									</TableCell>

									{/* update status form */}
									<TableCell sx={{ borderBottom: "none", position: "relative" }}>
										<Box
											sx={{
												position: "absolute",
												left: 0,
												top: 8,
												bottom: 0,
												borderLeft: 1,
												borderColor: "divider",
											}}
										/>
										<Form method="post" style={{ display: "inline" }}>
											<input type="hidden" name="intent" value="update-status" />
											<input type="hidden" name="id" value={app.id} />
											
											<Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
												<FormControl size="small" sx={{ minWidth: 140 }}>
													<NativeSelect
														inputProps={{ 
															id: `status-${app.id}`, 
															name: "status",
															"aria-label": "status"
														}}
														defaultValue={app.status}
													>
														<option value="applied">applied</option>
														<option value="interviewing">interviewing</option>
														<option value="offer">offer</option>
														<option value="rejected">rejected</option>
													</NativeSelect>
												</FormControl>
												<Button type="submit" variant="outlined" size="small">
													Update
												</Button>
											</Stack>
										</Form>
									</TableCell>

									{/* delete button */}
									<TableCell sx={{ borderBottom: "none", position: "relative" }}>
										<Box
											sx={{
												position: "absolute",
												left: 0,
												top: 8,
												bottom: 0,
												borderLeft: 1,
												borderColor: "divider",
											}}
										/>
										<DeleteButtonWithConfirm id={app.id} company={app.company} role={app.role} />
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</Paper>
			</Stack>
			
			<Snackbar
				open={successOpen}
				autoHideDuration={4000}
				onClose={closeSuccess}
			>
				<Alert severity="success" sx={{ width: "100%" }}>
					{flash ? flashMessages[flash] ?? "Saved." : ""}
				</Alert>
			</Snackbar>

			<Snackbar
				open={errorOpen}
				autoHideDuration={6000}
				onClose={() => setErrorOpen(false)}
			>
				<Alert severity="error" sx={{ width: "100%" }}>
					{actionData?.error}
				</Alert>
			</Snackbar>
		</Container>
	);
}

// Next:
// Playwright (Day 2's second half, per original plan)