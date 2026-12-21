[**@vtherm/dashboard-sdk**](../../index.md)

***

# Interface: PlacementLineage

A widget contribution's resolved slot, including slots that are hidden, removed or replaced.

## Properties

### entry

> `readonly` **entry**: [`PlacedEntry`](PlacedEntry.md)

The contribution that owns this slot.

***

### replacementChain

> `readonly` **replacementChain**: readonly `string`[]

The identifiers of successive replacements, from the immediate replacement to the current slot.

***

### resolvedState

> `readonly` **resolvedState**: `"active"` \| `"removed"` \| `"replaced"`

The state of the last slot in the replacement chain, or this slot when it has no replacement.

***

### state

> `readonly` **state**: `"active"` \| `"removed"` \| `"replaced"`

Whether this slot is shown, removed, or replaced by another contribution.
