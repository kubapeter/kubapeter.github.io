"use strict";

const releaseStatus = document.querySelector("#release-status");
const releaseRetry = document.querySelector("#release-retry");

if (releaseStatus && releaseRetry) {
    const loadLatestRelease = async () => {
        releaseStatus.textContent = "Loading the latest release…";
        releaseRetry.hidden = true;

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);

        try {
            const response = await fetch("https://api.github.com/repos/spring-projects/spring-boot/releases/latest", {
                signal: controller.signal,
                credentials: "omit"
            });

            if (!response.ok) {
                throw new Error(`GitHub API returned HTTP ${response.status}`);
            }

            const release = await response.json();
            if (typeof release.tag_name !== "string" || !release.tag_name.trim()) {
                throw new Error("GitHub API returned an invalid release");
            }

            releaseStatus.textContent = `Latest release: ${release.tag_name}`;
        } catch (error) {
            console.error("Could not load the latest Spring Boot release:", error);
            releaseStatus.textContent = "The latest release could not be loaded. Please try again.";
            releaseRetry.hidden = false;
        } finally {
            clearTimeout(timeout);
        }
    };

    releaseRetry.addEventListener("click", loadLatestRelease);
    loadLatestRelease();
}
