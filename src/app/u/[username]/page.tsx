import { notFound } from 'next/navigation';
import { findUserByUsername } from '@/lib/turnkey';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BitcoinPattern } from '@/components/icons';
import { useWallet } from '@/hooks/use-wallet';
import { useForm, Controller } from 'react-hook-form';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Confetti } from '@/components/confetti';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import Link from 'next/link';
import { Copy, Check, ExternalLink } from 'lucide-react';

type TipJarClientProps = {
  recipientUsername: string;
};

const TipJarClient = ({ recipientUsername }: TipJarClientProps) => {
    "use client";

    const { user: sender, sendTip, loading, login } = useWallet();
    const { toast } = useToast();
    const [selectedAmount, setSelectedAmount] = useState<number | null>(0.00001);
    const [customAmount, setCustomAmount] = useState<string>('');
    const [isSuccess, setIsSuccess] = useState(false);
    const [txHash, setTxHash] = useState('');
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [newUsername, setNewUsername] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [copied, setCopied] = useState(false);
    
    const tipAmount = selectedAmount === null ? parseFloat(customAmount) || 0 : selectedAmount;

    const handleSendTip = async () => {
        if (!sender) {
            setIsLoginModalOpen(true);
            return;
        }

        if (tipAmount <= 0) {
            toast({ variant: 'destructive', title: "Invalid amount", description: "Please enter a tip amount greater than zero." });
            return;
        }
        
        try {
            const tx = await sendTip(recipientUsername, tipAmount);
            setTxHash(tx.txHash);
            setIsSuccess(true);
        } catch (error: any) {
            toast({ variant: 'destructive', title: "Tip failed", description: error.message || "There was a problem sending your tip." });
        }
    };

    const handleCreateWalletAndTip = async () => {
        if (!newUsername) return;
        setIsSubmitting(true);
        try {
            await login(newUsername);
            setIsLoginModalOpen(false);
            toast({ title: `Welcome, ${newUsername}!`, description: "Your wallet is ready. You can now send your tip." });
        } catch (error: any) {
            toast({ variant: 'destructive', title: "Creation failed", description: error.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    const copyTxHash = () => {
        navigator.clipboard.writeText(txHash);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }
    
    const predefinedAmounts = [0.00001, 0.00005, 0.0001];

    if (isSuccess) {
        return (
            <div className="relative">
                <Confetti active={true} />
                <Dialog open={true} onOpenChange={() => setIsSuccess(false)}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle className="text-2xl text-center text-green-500">✅ Tip Sent Successfully!</DialogTitle>
                            <DialogDescription className="text-center pt-4">
                                You're awesome! Thanks for spreading the love.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="py-4 space-y-4">
                             <div className="flex items-center gap-2 p-2 rounded-md bg-muted">
                                <span className='text-sm font-medium pl-2'>Tx Hash:</span>
                                <Input readOnly value={txHash} className="truncate bg-transparent border-0 text-muted-foreground" />
                                <Button variant="ghost" size="icon" onClick={copyTxHash}>
                                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                </Button>
                            </div>
                            <Button className="w-full" asChild>
                                <Link href="/dashboard">Back to Dashboard</Link>
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        )
    }


    return (
        <>
            <CardContent className="pt-6 space-y-4">
                <div className="grid grid-cols-3 gap-2">
                    {predefinedAmounts.map(amount => (
                        <Button key={amount} variant={selectedAmount === amount ? 'default' : 'outline'} onClick={() => { setSelectedAmount(amount); setCustomAmount(''); }} className="rounded-xl h-12">
                            {amount} <span className="text-xs ml-1">sBTC</span>
                        </Button>
                    ))}
                    <Button variant={selectedAmount === null ? 'default' : 'outline'} onClick={() => setSelectedAmount(null)} className="rounded-xl h-12 col-span-3 sm:col-span-1">
                        Custom
                    </Button>
                </div>
                {selectedAmount === null && (
                    <Input 
                        type="number"
                        placeholder="Enter custom amount"
                        value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)}
                        className="h-12 text-center"
                    />
                )}
                <Button size="lg" className="w-full h-14 text-lg rounded-xl" onClick={handleSendTip} disabled={loading}>
                    {loading ? 'Sending...' : `Send ${tipAmount > 0 ? tipAmount : ''} sBTC Tip`}
                </Button>
                <p className="text-xs text-center text-muted-foreground pt-2">
                    Tips are sent directly via your embedded Bitcoin wallet using Turnkey SDK.
                </p>
            </CardContent>

             <Dialog open={isLoginModalOpen} onOpenChange={setIsLoginModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Create a Wallet to Tip</DialogTitle>
                        <DialogDescription>
                            You need a TipBits wallet to send tips. It's fast and free.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <Input 
                            placeholder="Choose a username"
                            value={newUsername}
                            onChange={(e) => setNewUsername(e.target.value)}
                        />
                        <Button className="w-full" onClick={handleCreateWalletAndTip} disabled={isSubmitting}>
                            {isSubmitting ? 'Creating...' : 'Create Wallet & Continue'}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
};


export default async function TipPage({ params }: { params: { username: string } }) {
  const user = await findUserByUsername(params.username);

  if (!user) {
    notFound();
  }

  return (
    <div className="relative min-h-[calc(100vh-8rem)] w-full flex items-center justify-center p-4 overflow-hidden">
        <BitcoinPattern />
      <div className="relative z-10 w-full max-w-md">
        <Card className="shadow-2xl border-2 border-accent/30 bg-card/80 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl">👋 {user.username}'s Tip Jar</CardTitle>
            <CardDescription className="pt-2 text-base">
              "Thanks for supporting my work 💛"
            </CardDescription>
          </CardHeader>
          <TipJarClient recipientUsername={user.username} />
        </Card>
      </div>
    </div>
  );
}
