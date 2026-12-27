// T(prompt, [[args, expected], ...], [questions from gentle to specific])
const T=(prompt,tests,hints)=>({prompt,tests,hints});
const pets=[{name:'Rex',kind:'dog',age:3},{name:'Tom',kind:'cat',age:9}];
const TASKS={
functions:[
 T('Write a function that takes a name and returns a greeting like "Hi, Ana!".',[[['Ana'],'Hi, Ana!'],[['Bo'],'Hi, Bo!']],
  ['What goes into your function, and what should come out?','Which part of the greeting changes, and which parts stay the same?','How can you join fixed text and a parameter into one string?','Does your function print the greeting, or return it?']),
 T('Write a function that takes a number and returns true if it is even.',[[[4],true],[[7],false],[[0],true]],
  ['What makes a number even?','Which operator tells you what is left over after a division?','What does a comparison such as === give you by itself?','Do you need an if at all, or can you return the comparison?']),
 T('Write a function that takes a list of numbers and returns the largest. Use a loop.',[[[[3,9,2]],9],[[[-5,-2,-8]],-2],[[[7]],7]],
  ['If you read the numbers one at a time, what must you remember?','What should that remembered value be before the loop starts?','Would starting at 0 work for a list of negative numbers?','Inside the loop, when should the remembered value be replaced?'])],
map:[
 T('Take a list of numbers and return each one doubled.',[[[[1,2,3]],[2,4,6]],[[[]],[]]],
  ['How long is the answer compared with the input?','Which method builds a new list with one result for every item?','That method wants a function. What does that function receive?','What must the callback hand back for a single number?']),
 T('Take a list of pet objects ({ name, kind, age }) and return only their names.',[[[pets],['Rex','Tom']]],
  ['What is one item of this list: a string, a number or something else?','How do you read one property of an object?','Given a single pet, what should your callback return?']),
 T('Take a list of words and return them numbered: ["1. tea", "2. milk"].',[[[['tea','milk']],['1. tea','2. milk']]],
  ['Besides the item, what else does the callback receive?','Where does counting start in an array, and where does your list start?','How would you glue the number, the dot and the word together?'])],
filter:[
 T('Take a list of numbers and return only the ones greater than 10.',[[[[4,11,10,30]],[11,30]],[[[1]],[]]],
  ['Is the answer a changed list, or a selection from it?','Which method keeps some items and drops the rest?','What kind of value must the callback return to say "keep this one"?','Should 10 itself stay?']),
 T('Take a list of pets ({ name, kind, age }) and return only the cats.',[[[pets],[pets[1]]]],
  ['What single question would you ask each pet?','Which property answers it?','Are you comparing with = or with ===?'])],
reduce:[
 T('Take a list of prices and return the total.',[[[[5,10,2]],17],[[[]],0]],
  ['You start with many values. How many should you end with?','While adding up by hand, what do you carry from one price to the next?','Which two things does the callback receive first?','What should the total be for an empty list, and where can you say so?']),
 T('Take a list of words and return an object counting each one: { a: 2, b: 1 }.',[[[['a','b','a']],{a:2,b:1}],[[[]],{}]],
  ['What should you have before you have seen any word?','After each word, what must the callback pass on to the next round?','What is the count of a word you have never seen?','How do you use a variable as a property name?'])],
forEach:[
 T('Use forEach to build and return a new list with every number squared.',[[[[2,3]],[4,9]],[[[]],[]]],
  ['What does forEach itself give back?','If it gives nothing back, where could the results be collected?','When should that collection be created: before or during the loop?','What should the last line of your function do?'])],
find:[
 T('Take a list of pets and a name. Return the pet with that name.',[[[pets,'Tom'],pets[1]],[[pets,'Zed'],undefined]],
  ['Do you want a list of matches or a single item?','Which method stops at the first match?','What does the callback compare with what?'])],
findIndex:[
 T('Take a list of numbers and return the position of the first negative one, or -1.',[[[[3,-1,-4]],1],[[[1,2]],-1]],
  ['Are you asked for the value or for where it is?','Which method answers with a position?','What test makes a number negative?'])],
some:[
 T('Take a list of ages and return true if anyone is under 18.',[[[[30,12]],true],[[[18,40]],false],[[[]],false]],
  ['Is the answer a list, an item or a yes/no?','How many matching ages are enough to answer?','Is 18 under 18?'])],
every:[
 T('Take a list of passwords and return true only if all have at least 8 characters.',[[[['abcdefgh','123456789']],true],[[['abcdefgh','abc']],false]],
  ['How many bad passwords does it take to make the answer false?','Which method asks a question about all items?','How do you find the length of a string?'])],
includes:[
 T('Take a list of allowed colors and a color. Return whether the color is allowed.',[[[['red','blue'],'blue'],true],[[['red'],'green'],false]],
  ['Do you need a custom test here, or are you just looking for a value?','Which array method takes a value instead of a callback?','Which of your two parameters do you call it on?'])],
flat:[
 T('Take a list of lists (such as [[1,2],[3]]) and return a single list.',[[[[[1,2],[3]]],[1,2,3]],[[[[],[4]]],[4]]],
  ['How deep is the nesting?','Which method removes a level of nesting?','Does it change your list or give you a new one?'])],
sort:[
 T('Take a list of numbers and return them from smallest to largest. Leave the original alone.',[[[[10,2,33,4]],[2,4,10,33]]],
  ['What order do you get for [10, 2] if you sort with no arguments? Why?','What should a compare function return when the first number is smaller?','Which arithmetic on a and b gives that sign?','Sorting changes the array. How could you sort a copy instead?'])],
keys:[
 T('Take an object and return how many properties it has.',[[[{a:1,b:2}],2],[[{}],0]],
  ['Does an object have a length?','What could you turn the object into that does have one?','Which Object method lists the property names?'])],
values:[
 T('Take an object such as { tea: 2, milk: 3 } and return the sum of its numbers.',[[[{tea:2,milk:3}],5],[[{}],0]],
  ['Do you need the names, the numbers or both?','Once you have an array of numbers, how have you added one up before?','What should an empty object give?'])],
entries:[
 T('Take an object such as { ana: 30 } and return sentences: ["ana is 30"].',[[[{ana:30,bo:5}],['ana is 30','bo is 5']]],
  ['You need each name together with its value. Which Object method gives pairs?','What does one pair look like?','How could you get both parts of a pair in the callback?','Which method turns each pair into a sentence?'])]
};
if(typeof module!=='undefined')module.exports={TASKS};
