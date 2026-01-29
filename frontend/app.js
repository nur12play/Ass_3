import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.13.2/+esm";

// 👇 Вставь адрес токена из Ignition deploy:
const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

const ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "event Transfer(address indexed from, address indexed to, uint256 value)"
];

const $ = (id) => document.getElementById(id);
const log = (msg) => ($("log").textContent = msg);

let provider, signer, contract, account, decimals;

async function refreshBalance() {
  if (!contract || !account) return;
  const bal = await contract.balanceOf(account);
  $("balance").textContent = ethers.formatUnits(bal, decimals);
}

async function connectWallet() {
  try {
    if (!window.ethereum) return log("MetaMask не найден. Установи MetaMask.");

    await window.ethereum.request({ method: "eth_requestAccounts" });

    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    account = await signer.getAddress();

    contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
    decimals = await contract.decimals();

    const name = await contract.name();
    const symbol = await contract.symbol();

    $("account").textContent = account;
    log(`Connected ✅\nToken: ${name} (${symbol})\nContract: ${CONTRACT_ADDRESS}`);

    await refreshBalance();

    // Слушаем Transfer события и обновляем баланс
    contract.on("Transfer", async (from, to, value) => {
      log(
        `Transfer event 📡\nfrom: ${from}\nto: ${to}\nvalue: ${ethers.formatUnits(value, decimals)}`
      );
      await refreshBalance();
    });
  } catch (e) {
    log(`Connect error ❌\n${e?.shortMessage || e?.message || e}`);
  }
}

async function doTransfer() {
  try {
    if (!contract) return log("Сначала нажми Connect Wallet.");

    const to = $("to").value.trim();
    const amountStr = $("amount").value.trim();

    if (!ethers.isAddress(to)) return log("Неверный адрес получателя.");
    if (!amountStr) return log("Введи сумму.");

    const amount = ethers.parseUnits(amountStr, decimals);

    log("Sending transaction... ⏳");
    const tx = await contract.transfer(to, amount);
    log(`Tx sent ✅\nHash: ${tx.hash}\nWaiting for confirmation...`);

    const receipt = await tx.wait();
    log(`Mined ✅\nBlock: ${receipt.blockNumber}\nHash: ${tx.hash}`);

    await refreshBalance();
  } catch (e) {
    // Reject в MetaMask тоже сюда попадёт
    log(`Transfer error ❌\n${e?.shortMessage || e?.message || e}`);
  }
}

$("connectBtn").addEventListener("click", connectWallet);
$("transferBtn").addEventListener("click", doTransfer);
