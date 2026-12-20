import { CATALOG, SLOTS, SLOT_OWNER, itemsOfSlot, type CatalogItem, type Slot } from '@nubo/points-engine';
import { Ballerina, ItemArt, MagicButton, Mascot, Panel, SkyBackground, StarShape } from '@nubo/ui';
import { useState } from 'react';
import { leaveFamily } from '../family/route';
import { wardrobe } from './strings';
import { useWardrobe } from './WardrobeProvider';

type Tone = 'kind' | 'info';

/**
 * The dressing room (RF15): the child buys and puts on costume items with her stars. A purchase
 * without enough stars is not recorded and only gets a kind message, no error and no sound.
 */
export default function Camerino() {
  const { balance, owned, equipped, ready, failed, buy, toggle } = useWardrobe();
  const [message, setMessage] = useState<{ text: string; tone: Tone } | null>(null);

  const choose = async (item: CatalogItem) => {
    try {
      if (owned.has(item.id)) {
        const wasWorn = equipped[item.slot] === item.id;
        await toggle(item.id);
        setMessage({ text: wasWorn ? wardrobe.takenoff(item.name) : wardrobe.puton(item.name), tone: 'info' });
        return;
      }
      const { result } = await buy(item.id);
      if (result.ok) setMessage({ text: wardrobe.bought(item.name), tone: 'info' });
      else if (result.reason === 'insufficient') setMessage({ text: wardrobe.missing(result.missing), tone: 'kind' });
      else if (result.reason === 'owned') setMessage({ text: wardrobe.alreadyOwned, tone: 'info' });
      else setMessage({ text: wardrobe.trouble, tone: 'kind' });
    } catch {
      setMessage({ text: wardrobe.trouble, tone: 'kind' });
    }
  };

  const groups: Array<{ owner: 'ballerina' | 'nubo'; title: string; slots: Slot[] }> = [
    { owner: 'ballerina', title: wardrobe.ballerinaTitle, slots: SLOTS.filter((s) => SLOT_OWNER[s] === 'ballerina') },
    { owner: 'nubo', title: wardrobe.nuboTitle, slots: SLOTS.filter((s) => SLOT_OWNER[s] === 'nubo') },
  ];

  return (
    <div className="fixed inset-0 z-40 overflow-auto" data-testid="wardrobe-area">
      <SkyBackground />
      <main className="nubo-screen" data-testid="wardrobe" data-state="wardrobe">
        <header className="nubo-header">
          <Panel className="flex flex-wrap items-center gap-4 px-6 py-3">
            <h1 className="m-0 text-prompt font-semibold">{wardrobe.title}</h1>
            <p
              data-testid="wardrobe-balance"
              aria-label={wardrobe.balanceLabel(balance)}
              className="m-0 ml-auto flex items-center gap-2 rounded-pill border-4 border-gold-deep bg-snow px-4 py-1 text-button font-semibold"
            >
              <StarShape className="size-8" />
              <span data-testid="wardrobe-balance-number">{balance}</span>
            </p>
            <MagicButton variant="secondary" data-testid="wardrobe-back" aria-label={wardrobe.backLabel} onClick={leaveFamily}>
              {wardrobe.back}
            </MagicButton>
          </Panel>
        </header>
        <div className="nubo-mascot-zone" style={{ position: 'sticky', top: '0.75rem', alignSelf: 'start' }}>
          <Mascot state="greet" data-testid="wardrobe-mascot" />
        </div>
        <div className="nubo-content">
          <div className="sticky top-2 z-10 min-h-[4.5rem]">
            <p
              role="status"
              aria-live="polite"
              data-testid="wardrobe-message"
              data-tone={message?.tone}
              className={
                message
                  ? 'nubo-fade-in m-0 flex items-center gap-3 rounded-control border-4 border-magic bg-parchment px-4 py-3 text-prompt font-semibold text-ink shadow-soft'
                  : 'sr-only'
              }
            >
              {message && (
                <>
                  <span aria-hidden="true" className="text-button">
                    ✦
                  </span>
                  <span>{message.text}</span>
                </>
              )}
            </p>
          </div>
          {!ready ? (
            <Panel>
              <p role="status" className="m-0 text-body">
                {wardrobe.loading}
              </p>
            </Panel>
          ) : failed ? (
            <Panel>
              <p role="alert" className="m-0 text-body">
                {wardrobe.loadFailed}
              </p>
            </Panel>
          ) : (
            groups.map((group) => (
              <Panel key={group.owner} className="grid gap-4" data-testid={`group-${group.owner}`}>
                <div className="flex items-center gap-4">
                  {group.owner === 'ballerina' && <Ballerina state="idle" className="h-44 w-auto shrink-0" data-testid="preview-ballerina" />}
                  <h2 className="m-0 text-prompt font-semibold">{group.title}</h2>
                </div>
                {group.slots.map((slot) => (
                  <section key={slot} aria-labelledby={`slot-${slot}`} className="grid gap-2">
                    <h3 id={`slot-${slot}`} className="m-0 text-body font-semibold text-ink-soft">
                      {wardrobe.slotTitle[slot]}
                    </h3>
                    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-5">
                      {itemsOfSlot(slot).map((item) => (
                        <li key={item.id}>
                          <ItemCard item={item} owned={owned.has(item.id)} worn={equipped[slot] === item.id} onChoose={() => void choose(item)} />
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </Panel>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

function ItemCard({ item, owned, worn, onChoose }: { item: CatalogItem; owned: boolean; worn: boolean; onChoose: () => void }) {
  const state = worn ? 'worn' : owned ? 'owned' : 'buy';
  return (
    <button
      type="button"
      onClick={onChoose}
      data-testid={`item-${item.id}`}
      data-state={state}
      aria-pressed={owned ? worn : undefined}
      aria-label={wardrobe.cardLabel(item.name, state, item.price)}
      className={
        'grid min-h-11 w-full cursor-pointer justify-items-center gap-1 rounded-control border-4 px-2 py-2 text-center text-ink ' +
        (worn ? 'border-success bg-snow' : owned ? 'border-magic bg-snow' : 'border-ink-soft bg-parchment')
      }
    >
      <ItemArt id={item.id} className="h-16 w-full" />
      <span className="text-body font-semibold leading-tight">{item.name}</span>
      <span className="inline-flex items-center gap-1 text-body font-semibold" data-testid={`state-${item.id}`}>
        {worn ? (
          <>
            <span aria-hidden="true">✓</span> {wardrobe.worn}
          </>
        ) : owned ? (
          wardrobe.owned
        ) : (
          <>
            <StarShape className="size-6" /> {wardrobe.price(item.price)}
          </>
        )}
      </span>
    </button>
  );
}
