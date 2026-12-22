import { IconButton } from "@mui/material";
import { useAppDispatch } from "@/store/hook";
import {
	setIsLoading,
	setPostBtnIsDisabled,
	setUploadError,
	setVideoAsset,
	setWrongType,
} from "@/store/features/uploader";
import { signOut } from "@/utils";
import { UploadError, uploadVideo } from "@/utils/uploadVideo";
import { isVideoMimeType, MAX_FILE_SIZE } from "@/utils/videoRules";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { VideoToUploadCondtion } from "..";

const VideoInputFile = () => {
	const dispatch = useAppDispatch();

	const handleVideoSelected = async (
		e: React.ChangeEvent<HTMLInputElement>
	) => {
		const selectedFile = e.target.files?.[0];
		if (!selectedFile) return;

		dispatch(setWrongType(false));
		dispatch(setUploadError(null));

		if (
			!isVideoMimeType(selectedFile.type) ||
			selectedFile.size > MAX_FILE_SIZE
		) {
			dispatch(setWrongType(true));
			return;
		}

		dispatch(setIsLoading(true));
		try {
			const video = await uploadVideo(selectedFile);
			dispatch(setPostBtnIsDisabled(false));
			dispatch(setVideoAsset(video));
		} catch (error) {
			const problem = error instanceof UploadError ? error.problem : "failed";
			if (problem === "type") {
				dispatch(setWrongType(true));
			} else {
				dispatch(setUploadError(problem));
			}
			// The session ended on the server: show the Google button again.
			if (problem === "signin") signOut();
		} finally {
			dispatch(setIsLoading(false));
		}
	};

	return (
		<>
			<CloudUploadIcon
				color="secondary"
				sx={{
					fontSize: { xs: 55, sm: 65 },
					transition: "all 0.3s ease-in-out",
				}}
			/>
			<VideoToUploadCondtion />
			<IconButton
				aria-label="upload a video"
				component="label"
				sx={{
					display: "block",
					height: "100%",
					position: "absolute",
					top: 0,
					left: 0,
					width: "100%",
					borderRadius: "0px",
					m: "0 !important",
				}}
			>
				<input
					required
					hidden
					type="file"
					name="video-uploaded"
					onChange={handleVideoSelected}
				/>
			</IconButton>
		</>
	);
};

export default VideoInputFile;
