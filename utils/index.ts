import { UserPostedToSanity } from "@/@types/userSanity";
import { addUser } from "@/store/features/authUser";
import { isLogin, setLoginStatus } from "@/store/features/loginChecker";
import store from "@/store/store";
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

export const createOrGetUser = async (response: any) => {
	// The server checks the credential with Google and answers with the user.
	const result = await fetch("/api/auth", {
		method: "POST",
		body: JSON.stringify({ credential: response.credential }),
		headers: {
			"Content-Type": "application/json",
		},
	});

	if (!result.ok) {
		console.log("Login Failed");
		return;
	}

	const user: UserPostedToSanity = await result.json();

	store.dispatch(addUser(user));
	store.dispatch(isLogin(true));
};

export const signOut = async () => {
	store.dispatch(setLoginStatus(false));
	store.dispatch(addUser(null));

	await fetch("/api/auth", { method: "DELETE" });
};
