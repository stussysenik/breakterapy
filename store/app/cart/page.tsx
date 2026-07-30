// The cart surface. Statically generated like the other three: the shell is
// build output, and the only thing fetched at request time is the cart the
// backend already owns.
import { Basket } from '../../ui/basket.tsx'

export const dynamic = 'force-static'

const Cart = () => <Basket />

export default Cart
