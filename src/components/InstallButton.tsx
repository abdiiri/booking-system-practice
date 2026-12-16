import { useEffect, useState } from 'react';
import { Download, Share, PlusSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { canPromptInstall, isIOS, isStandalone, promptInstall, subscribeInstall } from '@/lib/pwa';

/** Shows "Install app" when the browser can install SkyDesk (Chrome, Edge, Android) or explains how on iPhone/iPad. Hidden once installed. */
const InstallButton = ({ variant = 'secondary', size = 'sm', className = '' }: { variant?: 'secondary' | 'outline' | 'ghost' | 'default'; size?: 'sm' | 'default'; className?: string }) => {
  const [, force] = useState(0);
  const [help, setHelp] = useState(false);
  useEffect(() => subscribeInstall(() => force((n) => n + 1)), []);
  if (isStandalone()) return null;
  const can = canPromptInstall(), ios = isIOS();
  if (!can && !ios) return null;
  return (
    <>
      <Button size={size} variant={variant} className={className} onClick={() => (can ? promptInstall() : setHelp(true))}><Download className="w-4 h-4 mr-1.5" /> Install app</Button>
      <Dialog open={help} onOpenChange={setHelp}>
        <DialogContent className="text-foreground">
          <DialogHeader><DialogTitle>Install SkyDesk on your iPhone or iPad</DialogTitle></DialogHeader>
          <ol className="space-y-3 text-sm">
            <li className="flex gap-2"><Share className="w-5 h-5 shrink-0 text-primary" /> Open this page in <b>Safari</b> and tap the <b>Share</b> button.</li>
            <li className="flex gap-2"><PlusSquare className="w-5 h-5 shrink-0 text-primary" /> Choose <b>Add to Home Screen</b>, then tap <b>Add</b>.</li>
            <li>SkyDesk now opens from your home screen like a normal app.</li>
          </ol>
        </DialogContent>
      </Dialog>
    </>
  );
};
export default InstallButton;
