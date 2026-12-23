let authgearClient = null;
const AUTHGEAR_CLIENT_ID = "<CLIENT_ID>";
const AUTHGEAR_ENDPOINT = "<AUTHGEAR_ENDPOINT>";

const configureClient = async () => {
    authgearClient = window.authgear.default;

    await authgearClient.configure({
        endpoint: AUTHGEAR_ENDPOINT,
        clientID: AUTHGEAR_CLIENT_ID,
        sessionType: "refresh_token",
    }).then(
        () => {
            console.log("Authgear client successfully configured!");
        },
        (err) => {
            console.log("Failed to configure Authgear");
        }
    );
};

const login = async () => {
    await authgearClient
        .startAuthentication({
            redirectURI: "http://localhost:3000/",
            prompt: window.authgear.PromptOption.Login,
        })
        .then(
            () => {
                console.log("Logged in!");
            },
            (err) => {
                console.log("Log in failed", err);
            }
        );
};

const logout = async () => {
    await authgearClient
    .logout({
      redirectURI: window.location.origin,
    })
    .then(
      () => {
        console.log("Logged out successfully");
      },
      (err) => {
        console.log("Failed to logout");
      }
    );

    updateUI();
};

const openUserSettings = () => {
    authgearClient.open(window.authgear.Page.Settings);
}

window.onload = async () => {
    await configureClient();
    updateUI();

    // Back from Authgear: ?code=... on success, ?error=... on cancel or failure.
    const params = new URLSearchParams(window.location.search);
    if (params.has("code") || params.has("error")) {
        try {
            await authgearClient.finishAuthentication();
        } catch (err) {
            console.log("Failed to finish authentication", err);
        }
        updateUI();

        // Drop the one-time code from the URL, even if login failed.
        window.history.replaceState({}, document.title, "/");
    }
}

const updateUI = async () => {
    const isAuthenticated = authgearClient.sessionState === "AUTHENTICATED";

    document.getElementById("btn-logout").disabled = !isAuthenticated;
    document.getElementById("btn-login").disabled = isAuthenticated;
    document.getElementById("btn-settings").disabled = !isAuthenticated;
};