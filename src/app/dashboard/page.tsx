"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Copy, ExternalLink, Send, History, Plus, Minus, CopyCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

import { useWallet } from '@/hooks/use-wallet';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { AnimatePresence, motion } from 'framer-motion';

export default function DashboardPage() {
  const router = useRouter();
  const { user, balance, transactions, loading, initialLoad, refreshBalance } = useWallet();
  const { toast } = useToast();
  const [balanceKey, setBalanceKey] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!initialLoad && !user) {
      router.replace('/');
    }
  }, [initialLoad, user, router]);

  useEffect(() => {
    setBalanceKey(prev => prev + 1);
  }, [balance]);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    toast({ title: 'Copied to clipboard!' });
    setTimeout(() => setCopied(null), 2000);
  };

  if (initialLoad) {
    return (
      <div className="container py-8">
        <Skeleton className="h-8 w-48 mb-8" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const tipPageUrl = `${window.location.origin}/u/${user.username}`;

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Wallet Balance Card */}
        <Card className="border-accent/50 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Send className="w-5 h-5 text-primary" />
              Wallet Balance
            </CardTitle>
            <CardDescription>Your current sBTC balance.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">
              <AnimatePresence mode="wait">
                <motion.span
                  key={balanceKey}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.5 } }}
                  className="inline-block text-primary animate-glow"
                >
                  {balance.toFixed(5)}
                </motion.span>
              </AnimatePresence>
              <span className="text-2xl text-muted-foreground ml-2">sBTC</span>
            </div>
          </CardContent>
        </Card>

        {/* Wallet Info Card */}
        <Card className="border-accent/50 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="text-xl">Wallet Address</CardTitle>
            <CardDescription>Use this to receive sBTC directly.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 p-2 rounded-md bg-muted">
              <Input
                readOnly
                value={user.walletAddress}
                className="truncate bg-transparent border-0 text-muted-foreground"
              />
              <Button variant="ghost" size="icon" onClick={() => copyToClipboard(user.walletAddress, 'address')}>
                {copied === 'address' ? <CopyCheck className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tip Page Card */}
        <Card className="border-accent/50 shadow-sm hover:shadow-md transition-shadow lg:col-span-1 md:col-span-2">
          <CardHeader>
            <CardTitle className="text-xl">Your Tip Page</CardTitle>
            <CardDescription>Share this link to receive tips.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex items-center gap-2 p-2 rounded-md bg-muted">
              <Input
                readOnly
                value={`tipbits.app/u/${user.username}`}
                className="truncate bg-transparent border-0 text-muted-foreground"
              />
              <Button variant="ghost" size="icon" onClick={() => copyToClipboard(tipPageUrl, 'link')}>
                {copied === 'link' ? <CopyCheck className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <Button asChild variant="outline" className="w-full">
              <a href={tipPageUrl} target="_blank" rel="noopener noreferrer">
                Open Page <ExternalLink className="w-4 h-4 ml-2" />
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Actions and Transactions */}
      <div className="mt-8">
        <Card className="border-accent/50">
          <CardHeader>
            <CardTitle>Actions & History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-4 mb-6">
                {/* Send Tip Modal would go here if needed, but the main flow is from the tip page */}
                {/* <Button>Send Tip <Send className="w-4 h-4 ml-2" /></Button> */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="secondary">View Transactions <History className="w-4 h-4 ml-2" /></Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Transaction History</DialogTitle>
                    <DialogDescription>A record of your recent tips.</DialogDescription>
                  </DialogHeader>
                  <ScrollArea className="h-72">
                    <div className="space-y-4 pr-4">
                      {loading && transactions.length === 0 ? (
                        <div className='space-y-4'>
                            <Skeleton className='h-12 w-full'/>
                            <Skeleton className='h-12 w-full'/>
                            <Skeleton className='h-12 w-full'/>
                        </div>
                      ) : transactions.length > 0 ? (
                        transactions.map((tx) => (
                          <div key={tx.id}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                {tx.type === 'received' ? <Plus className="w-5 h-5 text-green-500 bg-green-500/10 p-1 rounded-full" /> : <Minus className="w-5 h-5 text-red-500 bg-red-500/10 p-1 rounded-full" />}
                                <div>
                                  <p className="font-medium">
                                    {tx.type === 'received' ? 'Received from' : 'Sent to'} {tx.party}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {formatDistanceToNow(new Date(tx.date), { addSuffix: true })}
                                  </p>
                                </div>
                              </div>
                              <div className={`font-semibold ${tx.type === 'received' ? 'text-green-500' : 'text-red-500'}`}>
                                {tx.type === 'received' ? '+' : '-'}{tx.amount.toFixed(5)} sBTC
                              </div>
                            </div>
                            <Separator className="mt-4" />
                          </div>
                        ))
                      ) : (
                        <p className="text-center text-muted-foreground py-10">No transactions yet.</p>
                      )}
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
