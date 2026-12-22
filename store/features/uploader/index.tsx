import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UploadedVideo } from "@/@types/video.types";

type UploaderInitialState = {
	isLoading: boolean;
	videoAsset: UploadedVideo | null;
	wrongType: boolean;
	uploadError: "signin" | "failed" | null;
	postBtnIsDisabled: boolean;
};

const initialState: UploaderInitialState = {
	isLoading: false,
	videoAsset: null,
	wrongType: false,
	uploadError: null,
	postBtnIsDisabled: true,
};

const uploaderSlice = createSlice({
	name: "uploader",
	initialState,
	reducers: {
		setIsLoading: (state, action: PayloadAction<boolean>) => {
			state.isLoading = action.payload;
		},
		setVideoAsset: (state, action: PayloadAction<UploadedVideo | null>) => {
			state.videoAsset = action.payload;
		},
		setWrongType: (state, action: PayloadAction<boolean>) => {
			state.wrongType = action.payload;
		},
		setUploadError: (
			state,
			action: PayloadAction<"signin" | "failed" | null>
		) => {
			state.uploadError = action.payload;
		},
		setPostBtnIsDisabled: (state, action: PayloadAction<boolean>) => {
			state.postBtnIsDisabled = action.payload;
		},
	},
});

export default uploaderSlice.reducer;
export const {
	setIsLoading,
	setVideoAsset,
	setWrongType,
	setUploadError,
	setPostBtnIsDisabled,
} = uploaderSlice.actions;
