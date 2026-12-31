const nameInput = document.querySelector('#nft_name');
const descriptionInput = document.querySelector('#nft_description');
const fileInput = document.querySelector('#asset-file');
const preview = document.querySelector('#asset-pic');
const result = document.querySelector('#ipfs_result');
const mintButton = document.querySelector('#mint');

fileInput.accept = 'image/*';

fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    URL.revokeObjectURL(preview.src);

    if (!file || !file.type.startsWith('image/')) {
        preview.style.display = 'none';
        return;
    }

    preview.src = URL.createObjectURL(file);
    preview.style.display = 'block';
});

async function upload(url, contentType, body) {
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': contentType },
        body,
    });
    if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
    const { cid } = await res.json();
    return `ipfs://${cid}`;
}

mintButton.addEventListener('click', async () => {
    const name = nameInput.value.trim();
    const description = descriptionInput.value.trim();
    const file = fileInput.files[0];

    if (!currentAccount) {
        result.textContent = 'Please connect your wallet';
        return;
    }
    if (!name || !file || !file.type.startsWith('image/')) {
        result.textContent = 'Name and image are required';
        return;
    }

    mintButton.disabled = true;
    try {
        const nft = await getContract('NFT', NFT_ADDRESS);

        result.textContent = 'Uploading image...';
        const image = await upload('/api/image', file.type, file);

        result.textContent = 'Uploading metadata...';
        const tokenURI = await upload('/api/metadata', 'application/json',
            JSON.stringify({ name, description, image }));

        result.textContent = 'Confirm in MetaMask...';
        const fee = await nft.getMintFee();
        const tx = await nft.mintNFT(tokenURI, await txOptions({ value: fee }));

        result.textContent = 'Waiting for confirmation...';
        await tx.wait();
        window.location.href = 'mintedItems.html';
    } catch (error) {
        console.error(error);
        result.textContent = error.message.includes('429')
            ? 'Too many uploads. Please try again in 15 minutes.'
            : 'Mint failed. Check the console.';
        mintButton.disabled = false;
    }
});