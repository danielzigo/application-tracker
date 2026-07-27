import { useRef, useState } from "react";
import {
	Button,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogContentText,
	DialogActions,
} from "@mui/material";
import { Form } from "react-router";

type DeleteButtonWithConfirmProps = {
	id: string;
	company: string;
	role: string;
}

export default function DeleteButtonWithConfirm({ id, company, role }: DeleteButtonWithConfirmProps) {
	const [open, setOpen] = useState(false);
	const formRef = useRef<HTMLFormElement>(null);

	return (
		<Form method="post" ref={formRef}>
			<input type="hidden" name="intent" value="delete" />
			<input type="hidden" name="id" value={id} />

			<Button 
				type="submit" 
				variant="outlined" 
				color="error" 
				size="small"
				onClick={(e) => {
					// With JS running, intercept the click and show a confirmation
          // dialog instead of submitting immediately. Without JS, this
          // handler never runs, so the button submits the form directly —
          // deletion still works, just without the confirmation step.
					// [edit this comment]
					e.preventDefault();
					setOpen(true);
				}}
			>
				Delete
			</Button>

			<Dialog open={open} onClose={() => setOpen(false)}>
				<DialogTitle>Delete application?</DialogTitle>
				<DialogContent>
					<DialogContentText>
						This will permanently remove {company} - {role} from your list.
					</DialogContentText>
				</DialogContent>
				<DialogActions>
					<Button onClick={() => setOpen(false)}>Cancel</Button>
					<Button 
						variant="outlined" 
						color="error" 
						size="small"
						onClick={() => {
							setOpen(false);
							formRef.current?.requestSubmit();
						}}
					>
						Delete
					</Button>
				</DialogActions>
			</Dialog>
		</Form>
	)
}