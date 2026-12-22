import { useAppSelector } from "@/store/hook";
import { Typography } from "@mui/material";

const UploadErrorMessage = () => {
	const uploadError = useAppSelector((state) => state.uploader.uploadError);

	return (
		<Typography
			variant="body2"
			color="primary.main"
			mt={2}
			px={2}
			textAlign={"center"}
			role="alert"
		>
			{uploadError === "signin"
				? "Please sign in with Google, then select your video again"
				: "We could not upload your video, please try again"}
		</Typography>
	);
};

export default UploadErrorMessage;
